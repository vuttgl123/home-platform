import { screen, waitFor, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { expect, test } from 'vitest'

import { todayInBusinessZone } from '@/lib/dates'
import { costTimeline, months } from '@/test/costBackend'
import { mockDownloads } from '@/test/downloads'
import { activityDays, overview, page, placeDetail, problem } from '@/test/fixtures'
import { mockShell } from '@/test/handlers'
import { renderApp } from '@/test/render'
import { server } from '@/test/server'

function entry(overrides: Record<string, unknown>) {
  return {
    entityType: 'PLACE',
    entityId: '1',
    versionNo: 1,
    action: 'CREATE',
    changedFields: null,
    changedBy: '42',
    changedAt: '2026-11-16T03:00:00Z',
    note: null,
    entityName: 'Toà A',
    ...overrides,
  }
}

/** Trả `limit` dòng đầu của `entries`, như backend; ghi lại tham số của mỗi lần hỏi. */
function mockActivity(entries: Record<string, unknown>[]) {
  const asked: string[] = []
  server.use(
    http.get('/api/registry/activity', ({ request }) => {
      const params = new URL(request.url).searchParams
      asked.push(params.toString())
      return HttpResponse.json(page(entries.slice(0, Number(params.get('limit') ?? 20))))
    }),
  )
  return asked
}

function setUp(overrides: Parameters<typeof overview>[0] = {}) {
  mockShell({ overview: overview(overrides) })
  return mockActivity([])
}

async function main() {
  const view = within(await screen.findByRole('main'))
  await view.findByRole('heading', { name: 'Tổng quan' })
  return view
}

test('showsTheHeadlineNumbers', async () => {
  setUp({ places: 1042 })
  renderApp({ route: '/w/7', userId: '42' })

  const view = await main()
  const tiles = within(view.getByRole('list', { name: 'Số liệu chính' })).getAllByRole('listitem')

  expect(tiles).toHaveLength(4)
  expect(tiles[0]).toHaveTextContent(/^1\.042\s*địa điểm$/)
  expect(tiles[1]).toHaveTextContent(/^18\s*người đang ở \/ 25 hồ sơ$/)
  expect(tiles[2]).toHaveTextContent(/^230\s*món đồ đang dùng$/)
  expect(tiles[3]).toHaveTextContent(/^3\s*món hỏng$/)
})

test('statusNumbersLinkToTheFilteredItemsPage', async () => {
  setUp()
  renderApp({ route: '/w/7', userId: '42' })

  const view = await main()

  expect(view.getByRole('link', { name: '230 món đồ đang dùng' })).toHaveAttribute('href', '/w/7/items?status=IN_USE')
  expect(view.getByRole('link', { name: '3 món hỏng' })).toHaveAttribute('href', '/w/7/items?status=BROKEN')
  const statuses = within(view.getByRole('region', { name: 'Đồ đạc theo trạng thái' }))
  expect(statuses.getByRole('link', { name: 'Đang dùng 230' })).toHaveAttribute('href', '/w/7/items?status=IN_USE')
  expect(statuses.getByRole('link', { name: 'Hỏng 3' })).toHaveAttribute('href', '/w/7/items?status=BROKEN')
  expect(statuses.getByRole('link', { name: 'Cất kho 12' })).toHaveAttribute('href', '/w/7/items?status=STORED')
  expect(statuses.getByRole('link', { name: 'Đã gỡ 40' })).toHaveAttribute('href', '/w/7/items?status=REMOVED')
})

test('placeTypesShowOccupiedAndVacant', async () => {
  setUp({
    placeTypes: [
      { typeId: '500', name: 'Phòng', total: 3, occupied: 2 },
      { typeId: '501', name: 'Tầng', total: 1, occupied: 0 },
    ],
  })
  renderApp({ route: '/w/7', userId: '42' })

  const types = within((await main()).getByRole('region', { name: 'Chỗ ở theo loại' }))
  const rows = types.getAllByRole('listitem')

  expect(rows).toHaveLength(2)
  // So từng phần chữ: thanh tỷ lệ (base-ui) chèn một chữ ẩn vào nội dung của dòng.
  expect(within(rows[0]).getByText('Phòng')).toBeInTheDocument()
  expect(within(rows[0]).getByText('2 có người · 1 trống')).toBeInTheDocument()
  expect(within(rows[1]).getByText('Tầng')).toBeInTheDocument()
  expect(within(rows[1]).getByText('0 có người · 1 trống')).toBeInTheDocument()
})

test('todoSectionHiddenWhenNothingIsMissing', async () => {
  setUp({ missingCodes: { places: 0, items: 0 } })
  renderApp({ route: '/w/7', userId: '42' })

  const view = await main()

  expect(view.queryByRole('region', { name: 'Cần xử lý' })).not.toBeInTheDocument()
  expect(view.queryByText(/chưa có mã/)).not.toBeInTheDocument()
})

test('todoSectionLinksToCatalog', async () => {
  setUp({ missingCodes: { places: 4, items: 0 } })
  renderApp({ route: '/w/7', userId: '42' })

  const todo = within((await main()).getByRole('region', { name: 'Cần xử lý' }))

  expect(todo.getByText('4 địa điểm chưa có mã')).toBeInTheDocument()
  // Dòng có số 0 không hiện.
  expect(todo.queryByText(/đồ chưa có mã/)).not.toBeInTheDocument()
  expect(todo.getByRole('link', { name: 'Cấp mã' })).toHaveAttribute('href', '/w/7/catalog#ma-tu-cap')
})

test('todoSectionCountsItemsToo', async () => {
  setUp({ missingCodes: { places: 0, items: 2 } })
  renderApp({ route: '/w/7', userId: '42' })

  const todo = within((await main()).getByRole('region', { name: 'Cần xử lý' }))

  expect(todo.getByText('2 đồ chưa có mã')).toBeInTheDocument()
  expect(todo.queryByText(/địa điểm chưa có mã/)).not.toBeInTheDocument()
})

test('recentActivityShowsFiveRows', async () => {
  mockShell({ overview: overview() })
  const asked = mockActivity(
    [1, 2, 3, 4, 5, 6, 7].map((n) => entry({ entityId: String(n), entityName: `P${n}`, changedAt: `2026-11-16T03:0${n}:00Z` })),
  )
  renderApp({ route: '/w/7', userId: '42' })

  const recent = within((await main()).getByRole('region', { name: 'Hoạt động gần đây' }))
  await recent.findByRole('link', { name: 'P1' })

  expect(recent.getAllByRole('listitem')).toHaveLength(5)
  expect(recent.getByRole('link', { name: 'P5' })).toHaveAttribute('href', '/w/7/places/5')
  expect(recent.queryByRole('link', { name: 'P6' })).not.toBeInTheDocument()
  expect(asked).toEqual(['limit=5'])
  expect(recent.getByRole('link', { name: 'Xem tất cả' })).toHaveAttribute('href', '/w/7/activity')
})

test('recentActivityCanBeEmpty', async () => {
  setUp()
  renderApp({ route: '/w/7', userId: '42' })

  const recent = within((await main()).getByRole('region', { name: 'Hoạt động gần đây' }))

  expect(await recent.findByText('Chưa có hoạt động nào.')).toBeInTheDocument()
})

test('downloadButtonSavesTheWholeWorkspace', async () => {
  setUp()
  const saved = mockDownloads()
  server.use(http.get('/api/registry/exports/workspace.xlsx', () => new HttpResponse('file')))
  const { user } = renderApp({ route: '/w/7', userId: '42' })

  await user.click((await main()).getByRole('button', { name: 'Tải Excel' }))

  await waitFor(() => expect(saved).toHaveLength(1))
  expect(saved[0].name).toMatch(/^nha-an-toan-bo-\d{4}-\d{2}-\d{2}\.xlsx$/)
})

/** Khôi phục ngay trên trang tổng quan: các con số phải theo kịp, không đợi mở lại trang. */
test('restoringFromRecentActivityRefreshesTheNumbers', async () => {
  let places = 41
  mockShell()
  server.use(
    http.get('/api/registry/overview', () => HttpResponse.json(overview({ places }))),
    http.post('/api/registry/places/9/restore', () => {
      places = 42
      return HttpResponse.json(placeDetail({ id: '9', name: 'P302' }))
    }),
  )
  mockActivity([entry({ entityId: '9', entityName: 'P302', action: 'DELETE', versionNo: 3 })])
  const { user } = renderApp({ route: '/w/7', userId: '42' })
  const view = await main()
  const tiles = () => within(view.getByRole('list', { name: 'Số liệu chính' })).getAllByRole('listitem')
  expect(tiles()[0]).toHaveTextContent(/^41\s*địa điểm$/)

  await user.click(await view.findByRole('button', { name: 'Khôi phục P302' }))

  await waitFor(() => expect(tiles()[0]).toHaveTextContent(/^42\s*địa điểm$/))
})

test('failedOverviewShowsAnErrorWithRetry', async () => {
  mockShell()
  let fail = true
  server.use(
    http.get('/api/registry/overview', () =>
      fail ? HttpResponse.json(problem(400, 'boom'), { status: 400 }) : HttpResponse.json(overview()),
    ),
  )
  mockActivity([])
  const { user } = renderApp({ route: '/w/7', userId: '42' })
  const view = within(await screen.findByRole('main'))
  expect(await view.findByText('boom')).toBeInTheDocument()

  fail = false
  await user.click(view.getByRole('button', { name: 'Thử lại' }))

  expect(await view.findByRole('heading', { name: 'Tổng quan' })).toBeInTheDocument()
})

test('occupancyIsShownAsAShareOfPlaces', async () => {
  setUp({
    placeTypes: [
      { typeId: '500', name: 'Phòng', total: 3, occupied: 2 },
      { typeId: '501', name: 'Tầng', total: 1, occupied: 0 },
      { typeId: '502', name: 'Căn hộ', total: 3, occupied: 3 },
    ],
  })
  renderApp({ route: '/w/7', userId: '42' })

  const types = within((await main()).getByRole('region', { name: 'Chỗ ở theo loại' }))

  // 2/3 làm tròn thành 67%; không ai ở là 0, ở kín là 100. Mỗi dòng ghi tỷ lệ cạnh số chỗ.
  // Tìm trong danh sách: tên loại cũng là nhãn trục của biểu đồ.
  const share = (name: string) => within(types.getAllByRole('listitem').find((row) => row.textContent?.startsWith(name)) as HTMLElement)
  expect(share('Phòng').getByText('67%')).toBeInTheDocument()
  expect(share('Tầng').getByText('0%')).toBeInTheDocument()
  expect(share('Căn hộ').getByText('100%')).toBeInTheDocument()
})

test('itemsDonutShowsTheTotal', async () => {
  setUp({ itemsByStatus: { IN_USE: 230, BROKEN: 3, STORED: 12, REMOVED: 40 } })
  renderApp({ route: '/w/7', userId: '42' })

  const statuses = within((await main()).getByRole('region', { name: 'Đồ đạc theo trạng thái' }))

  // Giữa vòng: tổng số món của mọi trạng thái (230 + 3 + 12 + 40).
  expect(statuses.getByText('285')).toBeInTheDocument()
  expect(statuses.getByText('món đồ')).toBeInTheDocument()
})

test('activityChartSumsTheFortnight', async () => {
  setUp({ activityByDay: activityDays({ 0: { created: 2 }, 12: { deleted: 1 }, 13: { created: 3, updated: 4, restored: 2 } }) })
  renderApp({ route: '/w/7', userId: '42' })

  const activity = within((await main()).getByRole('region', { name: 'Hoạt động 14 ngày qua' }))

  expect(activity.getByText('12 thay đổi')).toBeInTheDocument()
  expect(activity.getByText('Hôm nay: 9')).toBeInTheDocument()
})

test('olderRegistryWithoutActivityStillShowsTheOverview', async () => {
  setUp({ activityByDay: undefined })
  renderApp({ route: '/w/7', userId: '42' })

  const activity = within((await main()).getByRole('region', { name: 'Hoạt động 14 ngày qua' }))

  expect(activity.getByText('Chưa có số liệu hoạt động theo ngày.')).toBeInTheDocument()
})


/** Ngày `days` ngày sau `date` (YYYY-MM-DD), tính theo lịch. */
function plusDays(date: string, days: number): string {
  const [year, month, day] = date.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1, day + days)).toISOString().slice(0, 10)
}

function leaving(id: string, personName: string, placeName: string, endDate: string) {
  return { occupancyId: id, personId: `5${id}`, personName, placeId: `30${id}`, placeName, endDate }
}

test('endingSoonListsWhoIsLeaving', async () => {
  const today = todayInBusinessZone()
  setUp({
    endingSoon: {
      total: 2,
      rows: [leaving('1', 'Nguyễn An', 'P301', today), leaving('2', 'Trần Bình', 'P302', plusDays(today, 5))],
    },
  })
  renderApp({ route: '/w/7', userId: '42' })

  const soon = within((await main()).getByRole('region', { name: 'Sắp chuyển đi' }))
  expect(soon.getByRole('link', { name: 'Nguyễn An' })).toHaveAttribute('href', '/w/7/people/51')
  expect(soon.getByRole('link', { name: 'P301' })).toHaveAttribute('href', '/w/7/places/301')
  expect(soon.getByText('hôm nay')).toBeInTheDocument()
  expect(soon.getByText('còn 5 ngày')).toBeInTheDocument()
})

test('endingSoonShowsTotalAboveTen', async () => {
  const today = todayInBusinessZone()
  const rows = Array.from({ length: 10 }, (_, index) => leaving(String(index), `Người ${index}`, 'P301', plusDays(today, index + 1)))
  setUp({ endingSoon: { total: 12, rows } })
  renderApp({ route: '/w/7', userId: '42' })

  const soon = within((await main()).getByRole('region', { name: 'Sắp chuyển đi' }))
  expect(soon.getAllByRole('listitem')).toHaveLength(10)
  expect(soon.getByText('Hiện 10 trong 12 người')).toBeInTheDocument()
})

test('endingSoonEmpty', async () => {
  setUp({ endingSoon: { total: 0, rows: [] } })
  renderApp({ route: '/w/7', userId: '42' })

  const soon = within((await main()).getByRole('region', { name: 'Sắp chuyển đi' }))
  expect(soon.getByText('Không ai chuyển đi trong 30 ngày tới')).toBeInTheDocument()
})

test('olderRegistryHidesEndingSoon', async () => {
  setUp({ endingSoon: undefined })
  renderApp({ route: '/w/7', userId: '42' })

  const view = await main()
  expect(view.getByRole('region', { name: 'Chỗ ở theo loại' })).toBeInTheDocument()
  expect(view.queryByRole('region', { name: 'Sắp chuyển đi' })).toBeNull()
})

test('linksToVacancies', async () => {
  setUp()
  renderApp({ route: '/w/7', userId: '42' })

  expect((await main()).getByRole('link', { name: 'Xem chỗ trống' })).toHaveAttribute('href', '/w/7/vacancies')
})

test('costSectionShowsTwelveMonthsAndTotal', async () => {
  setUp({ costs: costTimeline(months('2025-12', 12), { '2026-01': { purchase: 1_200_000 }, '2026-11': { repair: 500_000, service: 50_000 } }) })
  renderApp({ route: '/w/7', userId: '42' })

  const costs = within((await main()).getByRole('region', { name: 'Chi phí 12 tháng qua' }))

  expect(costs.getByText('1.750.000 ₫')).toBeInTheDocument()
  expect(costs.getByText('Tháng này: 550.000 ₫')).toBeInTheDocument()
  expect(costs.getByRole('link', { name: 'Xem chi phí' })).toHaveAttribute('href', '/w/7/costs')
})

test('noSpendingExplainsHowToStart', async () => {
  setUp()
  renderApp({ route: '/w/7', userId: '42' })

  const costs = within((await main()).getByRole('region', { name: 'Chi phí 12 tháng qua' }))

  expect(
    costs.getByText('Chưa có khoản chi nào trong 12 tháng qua. Ghi giá mua trên món đồ, tiền bảo trì hoặc chi phí xử lý trên hồ sơ việc.'),
  ).toBeInTheDocument()
})

test('olderRegistryHidesCosts', async () => {
  setUp({ costs: undefined })
  renderApp({ route: '/w/7', userId: '42' })

  expect((await main()).queryByRole('region', { name: 'Chi phí 12 tháng qua' })).not.toBeInTheDocument()
})

test('stayOpsShowsFiveCounts', async () => {
  setUp({ stays: { arrivingSoon: 3, overdueArrivals: 1, overdueReturns: 2, openIssues: 4, placesNeedingPrep: 0 } })
  renderApp({ route: '/w/7', userId: '42' })

  const ops = within((await main()).getByRole('region', { name: 'Vận hành cư trú' }))
  const counts = within(ops.getByRole('list', { name: 'Vận hành cư trú' })).getAllByRole('listitem')

  expect(counts).toHaveLength(5)
  expect(counts[0]).toHaveTextContent(/^3\s*sắp nhận chỗ trong 7 ngày$/)
  expect(within(counts[0]).getByRole('link')).toHaveAttribute('href', '/w/7/todos?kind=ARRIVAL')
  expect(counts[1]).toHaveTextContent(/^1\s*quá hạn nhận chỗ$/)
  expect(within(counts[1]).getByRole('link')).toHaveAttribute('href', '/w/7/todos?kind=ARRIVAL')
  expect(counts[2]).toHaveTextContent(/^2\s*quá hạn trả chỗ$/)
  expect(within(counts[2]).getByRole('link')).toHaveAttribute('href', '/w/7/todos?kind=MOVE_OUT')
  expect(counts[3]).toHaveTextContent(/^4\s*chênh lệch bàn giao đang mở$/)
  expect(within(counts[3]).getByRole('link')).toHaveAttribute('href', '/w/7/todos?kind=HANDOVER_ISSUE')
  expect(counts[4]).toHaveTextContent(/^0\s*địa điểm cần chuẩn bị$/)
  expect(within(counts[4]).getByRole('link')).toHaveAttribute('href', '/w/7/todos?kind=PLACE_PREP')
})

test('oldRegistryWithoutStayOpsStillRenders', async () => {
  setUp({ stays: undefined })
  renderApp({ route: '/w/7', userId: '42' })

  const view = await main()
  expect(view.getByRole('list', { name: 'Số liệu chính' })).toBeInTheDocument()
  expect(view.queryByRole('region', { name: 'Vận hành cư trú' })).not.toBeInTheDocument()
})
