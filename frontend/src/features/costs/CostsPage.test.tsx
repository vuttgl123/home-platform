import { screen, waitFor, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'

import { costAmounts, costTimeline, mockCostBackend, months } from '@/test/costBackend'
import { mockDownloads } from '@/test/downloads'
import { itemCategory, placeType, problem } from '@/test/fixtures'
import { mockShell } from '@/test/handlers'
import { mockPlaceBackend } from '@/test/placeBackend'
import { renderApp } from '@/test/render'
import { server } from '@/test/server'

const YEAR = months('2025-12', 12)
const SPENDING = { '2025-12': { purchase: 1_200_000 }, '2026-11': { repair: 300_000, service: 50_000 } }

beforeEach(() => vi.useFakeTimers({ shouldAdvanceTime: true, now: new Date('2026-11-27T05:00:00Z') }))
afterEach(() => vi.useRealTimers())

function open(query = '', answers: Parameters<typeof mockCostBackend>[0] = {}) {
  mockShell({ placeTypes: [placeType()] })
  mockPlaceBackend([
    { id: '1', name: 'Toà A' },
    { id: '2', name: 'Toà B' },
    { id: '11', parentId: '1', name: 'Tầng 1' },
    { id: '111', parentId: '11', name: 'P101' },
  ])
  server.use(http.get('/api/registry/item-categories', () => HttpResponse.json([itemCategory({ id: '600', name: 'Nội thất' })])))
  const costs = mockCostBackend({ timeline: costTimeline(YEAR, SPENDING), ...answers })
  return { costs, ...renderApp({ route: `/w/7/costs${query}`, userId: '42' }) }
}

async function main() {
  return within(await screen.findByRole('main'))
}

/** Chữ của một phần tử, khoảng trắng không ngắt dòng thành khoảng trắng thường. */
const text = (element: Element) => element.textContent?.replaceAll(' ', ' ')

async function rows(table: string) {
  const found = within(await (await main()).findByRole('table', { name: table })).getAllByRole('row').slice(1)
  return found.map((row) => within(row).getAllByRole('cell').map(text))
}

const asked = (costs: { requests: string[] }, path: string) =>
  costs.requests.filter((request) => request.startsWith(`${path}?`)).map((request) => Object.fromEntries(new URLSearchParams(request.split('?')[1])))

const period = { name: 'Kỳ' }

test('tilesAndMonthTableUseTheTimeline', async () => {
  const { costs } = open()

  const tiles = within(await (await main()).findByRole('list', { name: 'Đã chi trong kỳ' }))
  await waitFor(() =>
    expect(tiles.getAllByRole('listitem').map(text)).toEqual(['Tổng 12 tháng gần nhất 1.550.000 ₫', 'Mua 1.200.000 ₫', 'Sửa chữa 300.000 ₫', 'Bảo trì 50.000 ₫']),
  )
  const table = await rows('Chi phí theo tháng')
  expect(table).toHaveLength(12)
  expect(table[0]).toEqual(['11/2026', '—', '300.000 ₫', '50.000 ₫', '350.000 ₫'])
  expect(table[1]).toEqual(['10/2026', '—', '—', '—', '0 ₫'])
  expect(table[11]).toEqual(['12/2025', '1.200.000 ₫', '—', '—', '1.200.000 ₫'])
  expect(asked(costs, '/timeline')).toEqual([{ unit: 'MONTH', from: '2025-12', to: '2026-11' }])
})

test('allTimeAsksForYearsAndShowsUndated', async () => {
  const { user, router, costs } = open()
  const content = await main()
  costs.answers.timeline = costTimeline(['2025', '2026'], { '2025': { purchase: 1_200_000 } }, { undated: { items: 2, amount: 600_000 }, allTime: true })

  await user.selectOptions(await content.findByRole('combobox', period), 'Mọi lúc')

  expect(router.state.location.search).toBe('?period=all')
  expect(text((await content.findAllByRole('listitem'))[0])).toBe('Tổng mọi lúc 1.800.000 ₫')
  expect(await rows('Chi phí theo năm')).toEqual([
    ['2026', '—', '—', '—', '0 ₫'],
    ['2025', '1.200.000 ₫', '—', '—', '1.200.000 ₫'],
  ])
  expect(asked(costs, '/timeline').at(-1)).toEqual({ unit: 'YEAR' })
  expect(text(content.getByRole('note'))).toContain('2 món có giá mua nhưng không rõ ngày: 600.000 ₫. Khoản này có trong tổng')
})

/** Xem một kỳ thì khoản không rõ ngày nằm ngoài tổng; trang phải nói ngược lại với "Mọi lúc". */
test('undatedIsOutsideABoundedPeriod', async () => {
  open('', { timeline: costTimeline(YEAR, SPENDING, { undated: { items: 1, amount: 600_000 } }) })
  expect(text(await (await main()).findByRole('note'))).toContain('1 món có giá mua nhưng không rõ ngày: 600.000 ₫. Khoản này không tính vào kỳ đang xem')
})

/** Năm nào cũng xem được theo tháng: bấm năm đó trong bảng, và ô Kỳ nói đúng năm đang xem. */
test('aYearOpensItsMonths', async () => {
  const { user, router, costs } = open('?period=all', { timeline: costTimeline(['2023', '2024'], { '2023': { purchase: 5 } }) })

  await user.click(await (await main()).findByRole('link', { name: '2023' }))

  expect(router.state.location.search).toBe('?period=2023')
  await waitFor(() => expect(asked(costs, '/timeline').at(-1)).toEqual({ unit: 'MONTH', from: '2023-01', to: '2023-12' }))
  expect((await main()).getByRole('combobox', period)).toHaveDisplayValue('Năm 2023')
  expect(text((await main()).getAllByRole('listitem')[0])).toMatch(/^Tổng năm 2023 /)
})

test('placesTabDrillsDown', async () => {
  const floor = { placeId: '11', name: 'Tầng 1', code: 'T1', placeTypeName: 'Tầng', hasChildren: true, ...costAmounts({ purchase: 900_000 }) }
  const room = { placeId: '111', name: 'P101', code: null, placeTypeName: 'Phòng', hasChildren: false, ...costAmounts({ repair: 300_000 }) }
  const { user, router, costs } = open('?root=1&tab=places', { places: { path: [{ id: '1', name: 'Toà A' }], here: null, places: [floor] } })
  const content = await main()
  expect(await content.findByText('Khoản gắn với việc tính tại địa điểm xử lý. Các khoản khác tính theo nơi đang đặt món đồ.')).toBeInTheDocument()

  costs.answers.places = {
    path: [
      { id: '1', name: 'Toà A' },
      { id: '11', name: 'Tầng 1' },
    ],
    here: costAmounts({ purchase: 600_000 }),
    places: [room],
  }
  await user.click(await content.findByRole('link', { name: 'Tầng 1' }))

  expect(router.state.location.search).toBe('?root=11&tab=places')
  expect(await content.findByRole('link', { name: 'P101' })).toHaveAttribute('href', '/w/7/places/111')
  expect(await rows('Chi phí theo địa điểm')).toEqual([
    ['P101', 'Phòng', '—', '300.000 ₫', '—', '300.000 ₫'],
    ['Đặt trực tiếp ở Tầng 1', '—', '600.000 ₫', '—', '—', '600.000 ₫'],
  ])
  expect(asked(costs, '/places').at(-1)).toEqual({ from: '2025-12', to: '2026-11', rootId: '11' })

  // Đường dẫn nói đang ở đâu và đưa lên lại; ô Toà vẫn là toà chứa nơi đang xem.
  const trail = within(await content.findByRole('navigation', { name: 'Nơi đang xem' }))
  expect(trail.getAllByRole('link').map((link) => link.textContent)).toEqual(['Mọi địa điểm', 'Toà A', 'Tầng 1'])
  expect(content.getByRole('combobox', { name: 'Toà' })).toHaveDisplayValue('Toà A')
  await user.click(trail.getByRole('link', { name: 'Mọi địa điểm' }))
  expect(router.state.location.search).toBe('?tab=places')
})

test('itemsTabLinksAndSaysWhenCut', async () => {
  const item = { itemId: '900', code: 'DD-1', name: 'Máy lạnh', placeId: '111', placeName: 'P101', removed: false, ...costAmounts({ purchase: 9 }) }
  const { costs } = open('?tab=items', {
    items: { items: [item, { ...item, itemId: '901', code: null, name: 'Tủ lạnh', removed: true }], more: true },
  })
  const content = await main()

  expect(await content.findByRole('link', { name: 'Máy lạnh' })).toHaveAttribute('href', '/w/7/items/900')
  const [first, second] = within(content.getByRole('table', { name: 'Chi phí theo món' })).getAllByRole('row').slice(1)
  expect(within(first).getByRole('link', { name: 'P101' })).toHaveAttribute('href', '/w/7/places/111')
  expect(within(first).queryByText('Đã gỡ')).not.toBeInTheDocument()
  expect(within(second).getByText('Đã gỡ')).toBeInTheDocument()
  expect(content.getByText('Chỉ hiện 2 món chi nhiều nhất.')).toBeInTheDocument()
  // Tab nào mở thì mới tải dữ liệu của tab đó.
  expect(asked(costs, '/places')).toEqual([])
})

test('filtersGoToEveryRequest', async () => {
  const { user, router, costs } = open()
  const content = await main()

  await content.findByRole('option', { name: 'Toà B' })
  await user.selectOptions(content.getByRole('combobox', { name: 'Toà' }), 'Toà B')
  await user.selectOptions(content.getByRole('combobox', { name: 'Nhóm' }), 'Nội thất')
  await user.click(await content.findByRole('tab', { name: 'Theo địa điểm' }))
  await user.click(await content.findByRole('tab', { name: 'Theo món' }))

  expect(router.state.location.search).toBe('?root=2&category=600&tab=items')
  const filter = { from: '2025-12', to: '2026-11', rootId: '2', categoryId: '600' }
  await waitFor(() => expect(asked(costs, '/items')).toEqual([filter]))
  expect(asked(costs, '/places')).toEqual([filter])
  expect(asked(costs, '/timeline').at(-1)).toEqual({ unit: 'MONTH', ...filter })

  // Bỏ lọc giữ nguyên tab đang xem.
  await user.click(content.getByRole('button', { name: 'Bỏ lọc' }))
  expect(router.state.location.search).toBe('?tab=items')
})

test('emptyPeriodSaysSo', async () => {
  open('', { timeline: costTimeline(YEAR) })
  const content = await main()
  expect(await content.findByText('Chưa có khoản chi nào trong kỳ này')).toBeInTheDocument()
  expect(content.queryByRole('table')).not.toBeInTheDocument()
})

test('reconciliation batches evidence and links to work and maintenance', async () => {
  const requested: string[][] = []
  server.use(
    http.get('/api/registry/costs/reconciliation', () => HttpResponse.json({
      totals: { estimate: '250000', actual: '150000', count: 2 },
      items: [
        { id: '81', workId: '81', placeId: '111', placeName: 'P101', title: 'Sửa đèn', day: '2026-11-26', estimate: '250000', actual: '120000', maintenanceId: '92', itemId: '42' },
        { id: '82', workId: '82', placeId: '111', placeName: 'P101', title: 'Kiểm tra van', day: '2026-11-26', actual: '30000' },
      ],
    })),
    http.get('/api/media/attachments/work-cost-evidence', ({ request }) => {
      requested.push(new URL(request.url).searchParams.getAll('workIds'))
      return HttpResponse.json(['81'])
    }),
  )
  open('?tab=reconciliation&root=111')
  const view = await main()
  const report = within(await view.findByRole('region', { name: 'Đối soát công việc và bảo trì' }))
  expect(await report.findByText('Có chứng từ')).toBeInTheDocument()
  expect(report.getByRole('link', { name: 'Thiếu chứng từ' })).toHaveAttribute('href', '/w/7/work/82')
  expect(report.getByRole('link', { name: 'Mở khoản bảo trì' })).toHaveAttribute('href', '/w/7/items/42?tab=maintenance#maintenance-92')
  expect(requested).toEqual([['81', '82']])
})

test('reconciliation exports the selected period, location and category instead of only the loaded page', async () => {
  const saved = mockDownloads()
  const sent: string[] = []
  server.use(
    http.get('/api/registry/costs/reconciliation', () => HttpResponse.json({ totals: { estimate: '0', actual: '0', count: 0 }, items: [] })),
    http.get('/api/registry/exports/cost-reconciliation.xlsx', ({ request }) => {
      sent.push(new URL(request.url).search)
      expect(request.headers.get('X-Workspace-Id')).toBe('7')
      return new HttpResponse('file')
    }),
  )
  const { user } = open('?tab=reconciliation&period=2025&root=111&category=600')
  await user.click(await screen.findByRole('button', { name: 'Tải Excel đối soát' }))
  await waitFor(() => expect(saved).toHaveLength(1))
  expect(sent).toEqual(['?from=2025-01&to=2025-12&rootId=111&categoryId=600'])
  expect(saved[0].name).toMatch(/-doi-soat-chi-phi-\d{4}-\d{2}-\d{2}\.xlsx$/)
})

test('reconciliation shows the approved amount and variance for a linked repair expense', async () => {
  server.use(
    http.get('/api/registry/costs/reconciliation', () => HttpResponse.json({
      totals: { estimate: '300000', actual: '380000', count: 1 },
      items: [{ id: '81', workId: '81', placeId: '111', placeName: 'Phòng 305', title: 'Sửa nước 305',
        day: '2026-11-26', estimate: '300000', actual: '380000', maintenanceId: '92', itemId: '42',
        approvedAmount: '390000', actualMinusApproved: '-10000', repairReview: 'RECONCILED' }],
    })),
    http.get('/api/media/attachments/work-cost-evidence', () => HttpResponse.json([])),
  )
  open('?tab=reconciliation&root=111')
  const view = await main()
  const report = within(await view.findByRole('region', { name: 'Đối soát công việc và bảo trì' }))
  expect(report.getByRole('link', { name: 'Sửa nước 305' })).toHaveAttribute('href', '/w/7/work/81#sua-thue-ngoai')
  expect(report.getByText('390.000 ₫')).toBeInTheDocument()
  expect(report.getByText('-10.000 ₫')).toBeInTheDocument()
  expect(report.getByText('Đã đối soát')).toBeInTheDocument()
  expect(await report.findByText('Chưa đính kèm ảnh chứng từ')).toBeInTheDocument()
})

test('failureOffersRetry', async () => {
  const { user, costs } = open()
  server.use(http.get('/api/registry/costs/timeline', () => HttpResponse.json(problem(404, 'Place not found: 5'), { status: 404 }), { once: true }))
  const content = await main()

  await user.click(await content.findByRole('button', { name: 'Thử lại' }))

  expect(await rows('Chi phí theo tháng')).toHaveLength(12)
  expect(asked(costs, '/timeline')).toHaveLength(1)
})

test('sidebarListsCostsRightAfterItems', async () => {
  open()
  const link = await screen.findByRole('link', { name: 'Chi phí' })
  expect(link).toHaveAttribute('href', '/w/7/costs')
  const names = screen.getAllByRole('link').map((each) => each.textContent ?? '')
  expect(names.indexOf('Đồ đạc') + 1).toBe(names.indexOf('Chi phí'))
})
