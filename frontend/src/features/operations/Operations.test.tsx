import { screen, waitFor, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { expect, onTestFinished, test, vi } from 'vitest'

import { page, problem } from '@/test/fixtures'
import { mockShell } from '@/test/handlers'
import { mockPlaceBackend } from '@/test/placeBackend'
import { renderApp } from '@/test/render'
import { server } from '@/test/server'
import { addDays, todayInBusinessZone } from '@/lib/dates'

const inventory = {
  id: '90', name: 'Kiểm kê hai phòng', snapshotAt: '2026-12-10T05:00:00Z', version: 1,
  inspectorId: '71', managerId: '72', status: 'OPEN',
}
const room201 = { placeId: '201', name: 'Phòng 201', code: 'P201' }
const room305 = { placeId: '305', name: 'Phòng 305', code: 'P305', enteredBy: '71', enteredAt: '2026-12-10T05:05:00Z' }
const kettle = { itemId: '42', name: 'Ấm nước', code: 'AM42', placeId: '201', quantity: 1 }
const observation = {
  id: '98', placeId: '305', itemName: 'Ấm nước', itemId: '42', quantity: 1, conditionState: 'OK',
  identification: 'MANUAL', observedAt: '2026-12-10T06:00:00Z', note: 'Ấm trong tủ',
}
const work = {
  id: '81', title: 'Thay khóa phòng', subjectType: 'PLACE', subjectId: '305', version: 1, expectedResult: 'Có chìa khóa',
  status: 'OPEN', dueOn: '2026-12-10', proposedAssigneeId: '72', blockingPrepId: '51', assigneeId: '71',
}
const workView = { work, placeName: 'Phòng 305', overdue: true, assigneeName: 'Lan', proposedAssigneeName: 'Hùng' }

async function main() {
  return within(await screen.findByRole('main'))
}

test('today and saved calendar views retain their range and overdue filter', async () => {
  mockShell()
  const today = todayInBusinessZone()
  const arrival = { stayId: '91', placeId: '305', placeName: 'Phòng 305', personName: 'Bình', kind: 'ARRIVAL', stage: 'PLANNED', day: today, free: 1 }
  server.use(http.get('/api/registry/handover-schedule', () => HttpResponse.json([
    { ...arrival, needsPrep: true, blockers: [{ id: '51', workId: '81', reason: 'Thay khóa', overdueDays: 2 }] },
    { ...arrival, stayId: '92', personName: 'Ngày kế tiếp', day: addDays(today, 1) },
  ])))
  const { router, user } = renderApp({ route: '/w/7/stays/calendar', userId: '42' })
  const view = await main()
  await user.click(await view.findByRole('button', { name: 'Chế độ xem' }))
  await user.click(await screen.findByRole('menuitem', { name: 'Bàn giao hôm nay' }))
  expect(router.state.location.search).toBe('?days=1')
  expect(await view.findByText('Sau khi tính lịch · 1 chỗ trống')).toBeInTheDocument()
  expect(view.queryByText('Ngày kế tiếp')).not.toBeInTheDocument()
  await user.click(view.getByRole('button', { name: 'Điều kiện quá hạn' }))
  expect(view.getByRole('link', { name: 'Thay khóa' })).toHaveAttribute('href', '/w/7/work/81')
  await user.click(view.getByRole('button', { name: 'Chế độ xem' }))
  await user.click(await screen.findByRole('menuitem', { name: 'Lưu bộ lọc hiện tại' }))
  const dialog = within(await screen.findByRole('dialog', { name: 'Lưu bộ lọc lịch bàn giao' }))
  await user.type(dialog.getByRole('textbox', { name: 'Tên chế độ xem' }), 'Việc ca đầu')
  await user.click(dialog.getByRole('button', { name: 'Lưu chế độ xem' }))
  await user.click(view.getByRole('button', { name: 'Điều kiện quá hạn' }))
  await user.click(view.getByRole('button', { name: 'Chế độ xem' }))
  await user.click(await screen.findByRole('menuitem', { name: 'Việc ca đầu' }))
  expect(router.state.location.search).toBe('?days=1&overdue=1')
})

test('calendar attention counts and filters exclude completed arrivals and the next day in a one-day view', async () => {
  mockShell()
  const today = todayInBusinessZone()
  const arrival = { stayId: '91', placeId: '305', placeName: 'Phòng 305', personName: 'Bình', kind: 'ARRIVAL', stage: 'PLANNED', day: today, free: -1 }
  server.use(http.get('/api/registry/handover-schedule', () => HttpResponse.json([
    arrival,
    { ...arrival, stayId: '92', personName: 'Lượt đã nhận', stage: 'ACTIVE', confirmedAt: `${today}T04:00:00Z` },
    { ...arrival, stayId: '93', personName: 'Lượt ngày mai', day: addDays(today, 1) },
  ])))
  const { router, user } = renderApp({ route: '/w/7/stays/calendar?days=1', userId: '42' })
  const view = await main()
  const overview = within(await view.findByRole('group', { name: 'Tóm tắt lượt bàn giao' }))
  expect(overview.getByRole('button', { name: 'Mọi lượt' })).toHaveAccessibleDescription('2 lượt')
  const capacity = overview.getByRole('button', { name: 'Vượt sức chứa' })
  expect(capacity).toHaveAccessibleDescription('1 lượt')
  await user.click(capacity)
  expect(router.state.location.search).toBe('?days=1&capacity=1')
  expect(view.getByRole('link', { name: /Bình/ })).toBeInTheDocument()
  expect(view.queryByRole('link', { name: /Lượt đã nhận|Lượt ngày mai/ })).not.toBeInTheDocument()
})

test('a suspension stays visible alongside free capacity and opens the affected arrivals', async () => {
  mockShell()
  const today = todayInBusinessZone()
  const restriction = { id: '61', reason: 'Rò nước khu vệ sinh', startsOn: today, restriction: 'BLOCKED' }
  const arrival = { stayId: '91', placeId: '305', placeName: 'Phòng 305', personName: 'An', kind: 'ARRIVAL', stage: 'PLANNED', day: today, free: 1 }
  server.use(
    http.get('/api/registry/handover-schedule', () => HttpResponse.json([
      { ...arrival, suspensions: [restriction] }, { ...arrival, stayId: '93', placeId: '306', placeName: 'Phòng 306', personName: 'Cúc' },
    ])),
    http.get('/api/registry/room-suspensions/61', () => HttpResponse.json({
      suspension: { ...restriction, state: 'CONFIRMED', placeId: '305', placeName: 'Phòng 305', version: 1,
        ownerId: '72', ownerName: 'Mai', reviewAt: `${today}T04:00:00Z` },
      affected: [{ id: '91', personName: 'An', stage: 'PLANNED', startDate: today, restriction: 'BLOCKED' }], events: [],
    })),
  )
  const { router, user } = renderApp({ route: '/w/7/stays/calendar', userId: '42' })
  const view = await main()
  await user.click(await view.findByRole('button', { name: 'Tạm ngưng xếp chỗ' }))
  expect(router.state.location.search).toBe('?suspension=1')
  expect(view.getByText('Sau khi tính lịch · 1 chỗ trống')).toBeInTheDocument()
  expect(view.queryByRole('link', { name: /Cúc/ })).not.toBeInTheDocument()
  await user.click(view.getByRole('link', { name: /Rò nước khu vệ sinh/ }))
  expect(await screen.findByRole('heading', { name: 'Tạm ngưng xếp chỗ · Phòng 305' }, { timeout: 6000 })).toBeInTheDocument()
  const detail = await main()
  expect(detail.getByRole('link', { name: 'An' })).toHaveAttribute('href', '/w/7/stays/91')
  expect(detail.getByRole('link', { name: 'Về lịch bàn giao' })).toHaveAttribute('href', expect.stringContaining('?suspension=1'))
}, 10_000)

test('a closed shift prints the saved packet and separates later notes', async () => {
  mockShell()
  const print = vi.spyOn(window, 'print').mockImplementation(() => {})
  onTestFinished(() => print.mockRestore())
  const live = vi.fn()
  server.use(
    http.get('/api/registry/shift-handoffs/preview', () => { live(); return HttpResponse.json({}) }),
    http.get('/api/registry/shift-handoffs/407', () => HttpResponse.json({
      summary: { id: '407', shiftOn: '2026-12-10', placeId: '305', placeName: 'Phòng 305', outgoingName: 'Lan', incomingName: 'Hùng', note: 'Ghi lúc chốt', createdAt: '2026-12-10T06:00:00Z' },
      snapshot: { work: [workView], reviews: [] },
      notes: [{ id: '9', actorName: 'Lan', note: 'Đã bàn giao chìa dự phòng', createdAt: '2026-12-10T07:00:00Z' }],
    })),
  )
  const { router, user } = renderApp({ route: '/w/7/work/shift?view=history&packet=407', userId: '42' })
  await user.click(await screen.findByRole('link', { name: 'Bản in phiếu' }))
  expect(await screen.findByRole('heading', { name: 'Phiếu giao ca' })).toBeInTheDocument()
  expect(router.state.location.pathname).toBe('/w/7/work/shift/407/print')
  expect(within(screen.getByRole('region', { name: 'Việc lúc chốt' })).getByText('Thay khóa phòng')).toBeInTheDocument()
  expect(within(screen.getByRole('region', { name: 'Bổ sung sau chốt' })).getByText('Đã bàn giao chìa dự phòng')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Về phiếu giao ca' })).toHaveAttribute('href', '/w/7/work/shift?view=history&packet=407')
  await user.click(screen.getByRole('button', { name: 'In phiếu giao ca' }))
  expect(print).toHaveBeenCalledOnce()
  expect(live).not.toHaveBeenCalled()
})

test('the default queue opens attention work and its primary action accepts a pending transfer', async () => {
  mockShell()
  const queries: URLSearchParams[] = []
  const acceptance: unknown[] = []
  server.use(
    http.get('/api/registry/work-items', ({ request }) => {
      const params = new URL(request.url).searchParams
      queries.push(params)
      return HttpResponse.json(page([workView]))
    }),
    http.get('/api/registry/work-items/81', () => HttpResponse.json(workView)),
    http.get('/api/registry/work-items/81/events', () => HttpResponse.json([])),
    http.post('/api/registry/work-items/81/actions', async ({ request }) => {
      acceptance.push(await request.json())
      return HttpResponse.json({ ...workView, proposedAssigneeName: undefined, work: { ...work, proposedAssigneeId: undefined, assigneeId: '72' } })
    }),
  )
  const { router, user } = renderApp({ route: '/w/7/work', userId: '42' })
  const view = await main()
  expect(view.getByRole('button', { name: 'Cần chú ý' })).toHaveAttribute('aria-pressed', 'true')
  await user.click(await view.findByRole('link', { name: 'Thay khóa phòng' }))
  expect(queries[0].get('attention')).toBe('true')
  await user.click(await view.findByRole('button', { name: 'Tiếp nhận' }))
  const form = within(await screen.findByRole('dialog', { name: 'Tiếp nhận' }))
  await user.type(form.getByRole('textbox', { name: /Lý do/ }), 'Đã nhận ca')
  await user.click(form.getByRole('button', { name: 'Tiếp nhận' }))
  await waitFor(() => expect(acceptance[0]).toMatchObject({ action: 'ACCEPT', actorId: '72', reason: 'Đã nhận ca' }))
  await user.click(await view.findByRole('link', { name: 'Danh sách việc' }))
  expect(router.state.location.hash).toBe('#work-81')
})

test('the repair panel keeps the approved amount visible while a new quote awaits approval', async () => {
  mockShell()
  const quote = { vendor: 'Thợ Minh', validThrough: '2099-12-21', contact: 'Điện thoại', priceBasis: 'Gồm công và vật tư' }
  server.use(
    http.get('/api/registry/work-items/81', () => HttpResponse.json({ ...workView, placeId: '305',
      work: { ...work, title: 'Sửa nước 305', status: 'VERIFY', proposedAssigneeId: undefined } })),
    http.get('/api/registry/work-items/81/events', () => HttpResponse.json([])),
    http.get('/api/registry/work-items/81/cost', () => HttpResponse.json({ version: 0 })),
    http.get('/api/registry/work-items/81/repair-warranty', () => HttpResponse.json({ terms: [], cases: [] })),
    http.get('/api/registry/work-items/81/outsourced-repair', () => HttpResponse.json({ repair: {
      version: 7, stage: 'VERIFYING', selectedQuote: 2, approvedQuote: 1, approverName: 'Mai',
      quotes: [{ ...quote, revision: 2, amount: '390000', scope: 'Thêm đầu nối' },
        { ...quote, revision: 1, amount: '320000', scope: 'Thay đoạn ống' }],
      events: [], review: { status: 'AWAITING_COST', approved: '320000' },
    } })),
  )
  const { user } = renderApp({ route: '/w/7/work/81', userId: '42' })
  const view = await main()
  expect(await view.findByText('320.000 ₫')).toBeInTheDocument()
  expect(view.getByText('Thợ Minh · 390.000 ₫', { selector: 'dd' })).toBeInTheDocument()
  expect(view.queryByRole('button', { name: 'Nghiệm thu đạt' })).not.toBeInTheDocument()
  expect(view.queryByRole('button', { name: 'Xác nhận hoàn tất' })).not.toBeInTheDocument()
  await user.click(view.getByRole('button', { name: 'Duyệt báo giá' }))
  const dialog = within(await screen.findByRole('dialog', { name: 'Duyệt báo giá' }))
  expect(dialog.getByText(/390.000 ₫ · Thêm đầu nối/)).toBeInTheDocument()
})

test('a recurrence reported at 305 can open intake on the selected prior repair', async () => {
  mockShell()
  server.use(
    http.get('/api/registry/resident-reports/91', () => HttpResponse.json({ report: {
      id: '91', placeId: '305', placeName: 'Phòng 305', reporterName: 'Lan', severity: 'HANDOVER',
      ownerId: '72', ownerName: 'Hùng', status: 'VERIFYING', version: 2, channel: 'PHONE',
      receivedAt: '2026-12-21T04:00:00Z', description: 'Rò nước trở lại',
    }, work: [], availableWork: [], suspensions: [], events: [] })),
    http.get('/api/registry/places/305/repair-warranty/sources', () => HttpResponse.json([
      { workId: '81', title: 'Sửa nước 305 lần trước', resolvedOn: '2026-12-21' },
    ])),
    http.get('/api/registry/work-items/81', () => HttpResponse.json({ ...workView, placeId: '305',
      work: { ...work, title: 'Sửa nước 305 lần trước', status: 'DONE', proposedAssigneeId: undefined } })),
    http.get('/api/registry/work-items/81/events', () => HttpResponse.json([])),
    http.get('/api/registry/work-items/81/cost', () => HttpResponse.json({ version: 0 })),
    http.get('/api/registry/work-items/81/outsourced-repair', () => HttpResponse.json({ repair: { version: 7, stage: 'ACCEPTED' } })),
    http.get('/api/registry/work-items/81/repair-warranty', () => HttpResponse.json({ inspectionSequence: 7, terms: [], cases: [] })),
    http.get('/api/registry/resident-reports', () => HttpResponse.json({ items: [] })),
  )
  const { user } = renderApp({ route: '/w/7/room-operations/reports/91', userId: '42' })
  await user.click(await screen.findByRole('button', { name: 'Ghi tái phát từ lần sửa trước' }, { timeout: 6000 }))
  const origins = within(await screen.findByRole('dialog', { name: 'Chọn lần sửa đã nghiệm thu' }))
  await user.click(await origins.findByRole('link', { name: 'Sửa nước 305 lần trước' }))
  const form = within(await screen.findByRole('dialog', { name: 'Ghi nhận tái phát' }, { timeout: 6000 }))
  expect(form.getByRole('combobox', { name: 'Phản ánh liên quan' })).toHaveValue('91')
  expect(form.getByRole('checkbox', { name: 'Ảnh hưởng bàn giao phòng' })).toBeChecked()
})

test('inventory preserves the draft and request identity on retry and reopens the latest observation', async () => {
  mockShell()
  const requests: { requestId: string; previousId?: string; note?: string }[] = []
  let state = { inventory, rooms: [room201, room305], expected: [kettle], observations: [observation], decisions: [] }
  server.use(
    http.get('/api/registry/inventories/90', () => HttpResponse.json(state)),
    http.get('/api/registry/inventories/identify', () => HttpResponse.json({ ...kettle, id: '42', kind: 'ITEM', placeName: 'Phòng 201' })),
    http.post('/api/registry/inventories/90/observations', async ({ request }) => {
      const sent = await request.json() as typeof requests[number]
      requests.push(sent)
      if (requests.length === 1) return HttpResponse.json(problem(503, 'Tạm mất kết nối'), { status: 503 })
      state = { ...state, inventory: { ...inventory, version: 2 }, observations: [
        observation, { ...observation, ...sent, id: '99', note: sent.note ?? '' },
      ] }
      return HttpResponse.json(state)
    }),
  )
  const { user } = renderApp({ route: '/w/7/inventories/90?room=305', userId: '42' })
  const view = await main()
  await user.click(await view.findByRole('button', { name: 'Nhập mã' }))
  const form = within(await screen.findByRole('dialog', { name: 'Ghi quan sát tại chỗ' }))
  await user.type(form.getByRole('textbox', { name: 'Mã món đồ hoặc tem QR' }), 'AM42')
  await user.click(form.getByRole('button', { name: 'Tra mã' }))
  expect(await form.findByText(/Đang ghi lại quan sát/)).toBeInTheDocument()
  expect(form.getByText('Dự kiến tại', { exact: false })).toHaveTextContent('Phòng 201')
  const note = form.getByRole('textbox', { name: /Tình trạng/ })
  expect(note).toHaveValue('Ấm trong tủ')
  await user.clear(note)
  await user.type(note, 'Đã kiểm tra tay cầm')
  await user.click(form.getByRole('button', { name: 'Lưu và tiếp tục' }))
  expect(await form.findByText('Tạm mất kết nối')).toBeInTheDocument()
  expect(note).toHaveValue('Đã kiểm tra tay cầm')
  await user.click(form.getByRole('button', { name: 'Thử lưu lại' }))
  expect(await view.findByText(/Đã lưu Ấm nước tại Phòng 305/)).toBeInTheDocument()
  expect(requests).toHaveLength(2)
  expect(requests[0]).toMatchObject({ previousId: '98', requestId: expect.stringMatching(/^[\da-f-]{36}$/) })
  expect(requests[1].requestId).toBe(requests[0].requestId)
  expect(view.getByRole('button', { name: 'Quét món' })).toBeInTheDocument()
})

test('a room label for another place prevents confirmation', async () => {
  mockShell()
  server.use(
    http.get('/api/registry/inventories/90', () => HttpResponse.json({ inventory, rooms: [room201, room305], expected: [], observations: [], decisions: [] })),
    http.get('/api/registry/inventories/identify', () => HttpResponse.json({ id: '305', name: 'Phòng 305', kind: 'PLACE', code: 'P305' })),
  )
  const { user } = renderApp({ route: '/w/7/inventories/90', userId: '42' })
  await user.click(await (await main()).findByRole('button', { name: 'Xác nhận đang tại phòng' }))
  const form = within(await screen.findByRole('dialog', { name: 'Xác nhận phòng thực tế' }))
  await user.type(form.getByRole('textbox', { name: 'Mã địa điểm hoặc tem QR' }), 'P305')
  await user.click(form.getByRole('button', { name: 'Tra mã' }))
  expect(await form.findByText(/Tem này thuộc Phòng 305/)).toBeInTheDocument()
  expect(form.getByRole('button', { name: 'Xác nhận' })).toBeDisabled()
})

test('a submitted inventory shows unfinished work before confirmation', async () => {
  mockShell()
  server.use(http.get('/api/registry/inventories/90', () => HttpResponse.json({
    inventory: { ...inventory, status: 'SUBMITTED' }, rooms: [room201, room305], expected: [kettle], observations: [observation], decisions: [],
  })))
  const { user } = renderApp({ route: '/w/7/inventories/90?room=305', userId: '42' })
  await user.click(await (await main()).findByRole('button', { name: 'Xác nhận đợt kiểm' }))
  const dialog = within(await screen.findByRole('dialog', { name: 'Xác nhận đợt kiểm kê' }))
  expect(dialog.getByRole('status')).toHaveTextContent('2 phòng chưa kiểm hết và 1 quan sát chờ đối chiếu')
  expect(dialog.getByRole('button', { name: 'Xác nhận' })).toBeDisabled()
})

test('a reloaded inventory restores the isolated draft and repeats the original request', async () => {
  mockShell()
  const payloads: { requestId: string; note?: string }[] = []
  const original = { inventory, rooms: [room201, room305], expected: [kettle], observations: [observation], decisions: [] }
  server.use(
    http.get('/api/registry/inventories/90', () => HttpResponse.json(original)),
    http.get('/api/registry/inventories/identify', () => HttpResponse.json({ ...kettle, id: '42', kind: 'ITEM' })),
    http.post('/api/registry/inventories/90/observations', async ({ request }) => {
      const sent = await request.json() as typeof payloads[number]
      payloads.push(sent)
      if (payloads.length === 1) return HttpResponse.json(problem(503, 'Tạm mất kết nối'), { status: 503 })
      return HttpResponse.json({ ...original, observations: [observation, { ...observation, ...sent, id: '99', previousId: '98' }] })
    }),
  )
  const route = '/w/7/inventories/90?room=305'
  const first = renderApp({ route, userId: '42' })
  await first.user.click(await (await main()).findByRole('button', { name: 'Nhập mã' }))
  const editing = within(await screen.findByRole('dialog', { name: 'Ghi quan sát tại chỗ' }))
  await first.user.type(editing.getByRole('textbox', { name: 'Mã món đồ hoặc tem QR' }), 'AM42')
  await first.user.click(editing.getByRole('button', { name: 'Tra mã' }))
  await editing.findByText(/Đang ghi lại quan sát/)
  await first.user.clear(editing.getByRole('textbox', { name: /Tình trạng/ }))
  await first.user.type(editing.getByRole('textbox', { name: /Tình trạng/ }), 'Đã đối chiếu tem với Bình')
  await first.user.click(editing.getByRole('button', { name: 'Lưu và tiếp tục' }))
  await editing.findByText('Tạm mất kết nối')
  first.unmount()

  const reloaded = renderApp({ route, userId: '42' })
  await reloaded.user.click(await (await main()).findByRole('button', { name: 'Tiếp tục bản nháp' }))
  const recovered = within(await screen.findByRole('dialog', { name: 'Ghi quan sát tại chỗ' }))
  expect(recovered.getByRole('textbox', { name: /Tình trạng/ })).toHaveValue('Đã đối chiếu tem với Bình')
  await reloaded.user.click(recovered.getByRole('button', { name: 'Lưu và tiếp tục' }))
  await waitFor(() => expect(payloads).toHaveLength(2))
  expect(payloads[1].requestId).toBe(payloads[0].requestId)
})

test('shift opens the observation in its actual room and returns with the day and place intact', async () => {
  mockShell()
  mockPlaceBackend([{ id: '305', name: 'Phòng 305' }])
  const requests: URLSearchParams[] = []
  server.use(
    http.get('/api/registry/work-items', () => HttpResponse.json(page([workView]))),
    http.get('/api/registry/inventories/review-queue', ({ request }) => {
      requests.push(new URL(request.url).searchParams)
      return HttpResponse.json(page([{ ...observation, condition: 'OK', inventoryId: '90', inventoryName: inventory.name, placeName: room305.name, managerName: 'Hùng' }]))
    }),
    http.get('/api/registry/inventories/90', () => HttpResponse.json({ inventory, rooms: [room201, room305], expected: [kettle], observations: [observation], decisions: [] })),
  )
  const { router, user } = renderApp({ route: '/w/7/work/shift?date=2026-12-10&place=305', userId: '42' })
  const view = await main()
  expect(await view.findByRole('link', { name: 'Thay khóa phòng' })).toBeInTheDocument()
  await user.click(await view.findByRole('link', { name: 'Ấm nước' }))
  expect(router.state.location).toMatchObject({ search: '?room=305', hash: '#observation-98' })
  expect(await view.findByRole('heading', { name: /Phòng 305/ })).toBeInTheDocument()
  await user.click(view.getByRole('link', { name: 'Quay lại giao ca' }))
  expect(router.state.location).toMatchObject({ search: '?date=2026-12-10&place=305', hash: '#pending-98' })
  expect(requests[0].get('shiftOn')).toBe('2026-12-10')
  expect(requests[0].get('placeId')).toBe('305')
})
