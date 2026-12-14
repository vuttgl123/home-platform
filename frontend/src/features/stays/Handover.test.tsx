import { screen, waitFor, within } from '@testing-library/react'
import type { UserEvent } from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'

import type { Occupancy } from '@/features/people'
import { handoverLine, problem } from '@/test/fixtures'
import { mockShell } from '@/test/handlers'
import { mockPeopleBackend } from '@/test/peopleBackend'
import { renderApp } from '@/test/render'
import { server } from '@/test/server'
import { mockStayBackend } from '@/test/stayBackend'

import type { Handover } from './types'

// "Hôm nay" của giao diện trùng với backend giả: 10/12/2026.
beforeEach(() => vi.useFakeTimers({ shouldAdvanceTime: true, now: new Date('2026-12-10T05:00:00Z') }))
afterEach(() => vi.useRealTimers())

async function main() {
  return within(await screen.findByRole('main'))
}

const binh = { id: '900', personId: '56', personFullName: 'Trần Bình', placeId: '201', placeName: 'Phòng 201' }
const planned: Partial<Occupancy> = {
  ...binh,
  stage: 'PLANNED',
  startDate: '2026-12-10',
  endDate: '2026-12-20',
  plannedStartDate: '2026-12-10',
  plannedEndDate: '2026-12-20',
}
const active: Partial<Occupancy> = { ...planned, stage: 'ACTIVE', startDate: '2026-12-01', endDate: '2026-12-31' }

/** Biên bản nhận của lượt 900: hai chìa khóa và một điều hòa trong kho. */
const checkIn: Partial<Handover> = {
  id: '10',
  occupancyId: '900',
  placeId: '201',
  placeName: 'Phòng 201',
  kind: 'CHECK_IN',
  handedOn: '2026-12-01',
  lines: [
    handoverLine({ id: '11', position: 1, label: 'Chìa khóa', qty: 2 }),
    handoverLine({ id: '12', position: 2, label: 'Điều hòa Daikin', itemId: '500', itemCode: 'TS000012', qty: 1 }),
  ],
}

/** Mở trang lượt 900 rồi bấm nút chính `action` ("Nhận chỗ" hay "Trả chỗ"); trả về hộp thoại cùng tên. */
async function open(action: string) {
  const { user } = renderApp({ route: '/w/7/stays/900', userId: '42' })
  const bar = within(await (await main()).findByRole('group', { name: 'Thao tác với lượt' }))
  await user.click(bar.getByRole('button', { name: action }))
  return { user, form: within(await screen.findByRole('dialog', { name: action })) }
}

/** Chọn Hùng làm người phụ trách. */
async function chooseStaff(user: UserEvent, form: ReturnType<typeof within>) {
  const staff = within(form.getByRole('group', { name: 'Người phụ trách' }))
  await user.click(staff.getByRole('button', { name: 'Chọn người' }))
  await user.type(staff.getByRole('searchbox', { name: 'Tìm người' }), 'Hùng')
  await user.click(await staff.findByRole('radio', { name: /Hùng/ }))
}

const writesTo = (backend: ReturnType<typeof mockStayBackend>, path: string) => backend.writes.filter((write) => write.path === path)

test('scrollsToTheHandoverSectionAfterLoading', async () => {
  mockShell()
  mockStayBackend({ today: '2026-12-10', stays: [active], handovers: [checkIn] })
  const scroll = vi.spyOn(Element.prototype, 'scrollIntoView')
  try {
    renderApp({ route: '/w/7/stays/900#bien-ban', userId: '42' })
    const handovers = await screen.findByRole('region', { name: 'Biên bản bàn giao' })
    await waitFor(() => expect(scroll.mock.contexts).toContain(handovers))
    expect(handovers).toHaveAttribute('id', 'bien-ban')
  } finally {
    scroll.mockRestore()
  }
})

test('checkOutStartsFromTheCheckInLines', async () => {
  mockShell()
  mockPeopleBackend({ people: [{ id: '70', fullName: 'Hùng' }] })
  const backend = mockStayBackend({ today: '2026-12-10', stays: [active], handovers: [checkIn] })
  const { user, form } = await open('Trả chỗ')

  const keys = within(await form.findByRole('group', { name: 'Chìa khóa' }))
  const cooler = within(form.getByRole('group', { name: 'Điều hòa Daikin' }))
  expect(keys.getByText('Theo biên bản nhận: 2')).toBeInTheDocument()
  expect(cooler.getByText('Theo biên bản nhận: 1')).toBeInTheDocument()
  expect(keys.getByRole('spinbutton', { name: 'Số lượng' })).toHaveValue(2)
  expect(keys.getByRole('combobox', { name: 'Kết quả' })).toHaveDisplayValue('Đủ')
  expect(keys.queryByLabelText('Hạn xử lý')).not.toBeInTheDocument()

  await user.selectOptions(keys.getByRole('combobox', { name: 'Kết quả' }), 'Thiếu')
  expect(keys.getByRole('group', { name: 'Người xử lý' })).toBeInTheDocument()
  expect(keys.getByLabelText('Hạn xử lý')).toBeInTheDocument()
  await user.clear(keys.getByRole('spinbutton', { name: 'Số lượng' }))
  await user.type(keys.getByRole('spinbutton', { name: 'Số lượng' }), '1')
  await user.type(keys.getByLabelText('Hạn xử lý'), '2026-12-15')

  // Người phụ trách là bắt buộc khi xác nhận trả chỗ (H8).
  await user.click(form.getByRole('button', { name: 'Trả chỗ' }))
  expect(await form.findByText('Chọn người phụ trách')).toBeInTheDocument()
  expect(writesTo(backend, '/occupancies/900/check-out')).toHaveLength(0)

  await chooseStaff(user, form)
  await user.click(form.getByRole('button', { name: 'Trả chỗ' }))

  await waitFor(() => expect(writesTo(backend, '/occupancies/900/check-out')).toHaveLength(1))
  expect(writesTo(backend, '/occupancies/900/check-out')[0].body).toEqual({
    version: 1,
    lastDay: '2026-12-10',
    handedOn: '2026-12-10',
    staffId: '70',
    lines: [
      { baselineLineId: '11', qty: 1, outcome: 'MISSING', dueOn: '2026-12-15' },
      { baselineLineId: '12', qty: 1, outcome: 'OK' },
    ],
  })
  const page = await main()
  expect(await page.findByText('Đã trả chỗ')).toBeInTheDocument()
  const returned = within(await page.findByRole('region', { name: 'Biên bản trả' }))
  expect(await returned.findByText('Thiếu')).toBeInTheDocument()
  expect(returned.getByText('Đang theo dõi')).toBeInTheDocument()
})

test('draftIsSavedAndResumed', async () => {
  mockShell()
  const backend = mockStayBackend({ today: '2026-12-10', stays: [active], handovers: [checkIn] })
  const { user, form } = await open('Trả chỗ')

  await user.type(form.getByRole('textbox', { name: 'Ghi chú' }), 'Khách còn để lại vali')
  const cooler = within(await form.findByRole('group', { name: 'Điều hòa Daikin' }))
  await user.selectOptions(cooler.getByRole('combobox', { name: 'Kết quả' }), 'Hỏng')
  // Nháp không cần đủ thông tin: chưa chọn người phụ trách vẫn lưu được.
  await user.click(form.getByRole('button', { name: 'Lưu nháp' }))

  await waitFor(() => expect(writesTo(backend, '/occupancies/900/handovers/CHECK_OUT/draft')).toHaveLength(1))
  expect(writesTo(backend, '/occupancies/900/handovers/CHECK_OUT/draft')[0]).toMatchObject({
    method: 'PUT',
    body: {
      lastDay: '2026-12-10',
      handedOn: '2026-12-10',
      note: 'Khách còn để lại vali',
      lines: [
        { baselineLineId: '11', qty: 2, outcome: 'OK' },
        { baselineLineId: '12', qty: 1, outcome: 'DAMAGED' },
      ],
    },
  })
  expect(writesTo(backend, '/occupancies/900/handovers/CHECK_OUT/draft')[0].body).not.toHaveProperty('version')
  await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Trả chỗ' })).not.toBeInTheDocument())
  const page = await main()
  expect(await page.findByText('Chờ xác minh trả')).toBeInTheDocument()
  expect(await page.findByRole('region', { name: 'Nháp biên bản trả' })).toBeInTheDocument()

  const again = await reopen(user, 'Trả chỗ')
  expect(again.getByRole('textbox', { name: 'Ghi chú' })).toHaveValue('Khách còn để lại vali')
  const resumed = within(again.getByRole('group', { name: 'Điều hòa Daikin' }))
  expect(resumed.getByRole('combobox', { name: 'Kết quả' })).toHaveDisplayValue('Hỏng')
  await user.click(again.getByRole('button', { name: 'Lưu nháp' }))
  await waitFor(() => expect(writesTo(backend, '/occupancies/900/handovers/CHECK_OUT/draft')).toHaveLength(2))
  expect(writesTo(backend, '/occupancies/900/handovers/CHECK_OUT/draft')[1].body).toMatchObject({ version: 1 })
})

async function reopen(user: UserEvent, action: string) {
  const bar = within((await main()).getByRole('group', { name: 'Thao tác với lượt' }))
  await user.click(bar.getByRole('button', { name: action }))
  return within(await screen.findByRole('dialog', { name: action }))
}

test('placeNotReadyExplainsWhy', async () => {
  mockShell()
  const backend = mockStayBackend({ today: '2026-12-10', stays: [planned] })
  // Điều kiện "Cần chuẩn bị" vừa được thêm sau khi trang tải: chỉ lệnh nhận chỗ biết.
  server.use(
    http.post('/api/registry/occupancies/:id/check-in', () =>
      HttpResponse.json({ ...problem(409, 'Place 201 needs preparing first'), code: 'PLACE_NOT_READY' }, { status: 409 }),
    ),
  )
  const { user, form } = await open('Nhận chỗ')

  expect(form.getByLabelText(/^Ngày nhận/)).toHaveValue('2026-12-10')
  await user.click(form.getByRole('button', { name: 'Nhận chỗ' }))

  expect(
    await form.findByText('Địa điểm đang cần chuẩn bị. Xác nhận xong các điều kiện ở trang địa điểm trước khi nhận chỗ.'),
  ).toBeInTheDocument()
  expect(form.getByRole('link', { name: 'Mở trang địa điểm' })).toHaveAttribute('href', '/w/7/places/201')
  expect(backend.stays.get('900')?.stage).toBe('PLANNED')
})

test('checkInRecordsTheHandoverLines', async () => {
  mockShell()
  const backend = mockStayBackend({
    today: '2026-12-10',
    stays: [planned],
    items: [{ id: '500', placeId: '201', name: 'Điều hòa Daikin', code: 'TS000012' }],
  })
  const { user, form } = await open('Nhận chỗ')

  await user.selectOptions(await form.findByRole('combobox', { name: 'Thêm món ở địa điểm' }), 'Điều hòa Daikin · TS000012')
  expect(form.getByRole('group', { name: 'Điều hòa Daikin' })).toBeInTheDocument()

  await user.click(form.getByRole('button', { name: 'Thêm mục khác' }))
  const line = within(form.getByRole('group', { name: 'Mục thêm 1' }))
  await user.type(line.getByRole('textbox', { name: 'Tên mục' }), 'Chìa khóa')
  await user.clear(line.getByRole('spinbutton', { name: 'Số lượng' }))
  await user.type(line.getByRole('spinbutton', { name: 'Số lượng' }), '2')
  await user.type(line.getByRole('textbox', { name: 'Tình trạng' }), 'Còn tốt')
  await user.click(form.getByRole('button', { name: 'Nhận chỗ' }))

  await waitFor(() => expect(writesTo(backend, '/occupancies/900/check-in')).toHaveLength(1))
  expect(writesTo(backend, '/occupancies/900/check-in')[0].body).toEqual({
    version: 1,
    handedOn: '2026-12-10',
    lines: [
      { itemId: '500', qty: 1 },
      { label: 'Chìa khóa', qty: 2, condition: 'Còn tốt' },
    ],
  })
  const page = await main()
  expect(await page.findByText('Đã nhận chỗ')).toBeInTheDocument()
  const received = within(await page.findByRole('region', { name: 'Biên bản nhận' }))
  expect(await received.findByText('Chìa khóa')).toBeInTheDocument()
})

test('openGapCanBeResolved', async () => {
  mockShell()
  const ended = { ...active, stage: 'ENDED' as const, endDate: '2026-12-08' }
  const checkOut: Partial<Handover> = {
    id: '20',
    occupancyId: '900',
    kind: 'CHECK_OUT',
    handedOn: '2026-12-08',
    lastDay: '2026-12-08',
    lines: [
      handoverLine({
        id: '21',
        label: 'Chìa khóa',
        baselineLineId: '11',
        expectedQty: 2,
        qty: 1,
        outcome: 'MISSING',
        followStatus: 'OPEN',
        assigneeId: '70',
        assigneeName: 'Hùng',
        dueOn: '2026-12-15',
      }),
    ],
  }
  const backend = mockStayBackend({ today: '2026-12-10', stays: [ended], handovers: [checkIn, checkOut] })
  const { user } = renderApp({ route: '/w/7/stays/900', userId: '42' })
  const returned = within(await (await main()).findByRole('region', { name: 'Biên bản trả' }))
  const row = within(await returned.findByRole('row', { name: /Chìa khóa/ }))
  expect(row.getByText('Thiếu')).toBeInTheDocument()
  expect(row.getByText('Đang theo dõi')).toBeInTheDocument()
  expect(row.getByText(/Hùng/)).toBeInTheDocument()

  await user.click(row.getByRole('button', { name: 'Đã xử lý' }))
  const form = within(await screen.findByRole('dialog', { name: 'Đã xử lý' }))
  expect(form.getByLabelText(/^Ngày xử lý/)).toHaveValue('2026-12-10')
  await user.click(form.getByRole('button', { name: 'Lưu' }))
  expect(await form.findByText('Ghi kết quả xử lý')).toBeInTheDocument()

  await user.type(form.getByRole('textbox', { name: 'Kết quả xử lý' }), 'Khách đã gửi lại chìa')
  await user.click(form.getByRole('button', { name: 'Lưu' }))

  await waitFor(() => expect(writesTo(backend, '/handover-lines/21/resolve')).toHaveLength(1))
  expect(writesTo(backend, '/handover-lines/21/resolve')[0].body).toEqual({
    version: 1,
    resolvedOn: '2026-12-10',
    resolution: 'Khách đã gửi lại chìa',
  })
  const after = within(await returned.findByRole('row', { name: /Chìa khóa/ }))
  expect(await after.findByText('Đã xử lý 10/12/2026')).toBeInTheDocument()
  expect(after.getByText('Khách đã gửi lại chìa')).toBeInTheDocument()
  expect(after.queryByRole('button', { name: 'Đã xử lý' })).not.toBeInTheDocument()
})

test('noBaselineIsShown', async () => {
  mockShell()
  mockPeopleBackend({ people: [{ id: '70', fullName: 'Hùng' }] })
  const recorded: Partial<Occupancy> = { ...binh, stage: 'RECORDED', startDate: '2026-01-01', endDate: null }
  const backend = mockStayBackend({ today: '2026-12-10', stays: [recorded] })
  const { user, form } = await open('Trả chỗ')

  expect(await form.findByText(/Chưa có mốc đối chiếu/)).toBeInTheDocument()
  await chooseStaff(user, form)
  await user.click(form.getByRole('button', { name: 'Thêm mục khác' }))
  await user.type(within(form.getByRole('group', { name: 'Mục thêm 1' })).getByRole('textbox', { name: 'Tên mục' }), 'Chìa khóa')
  await user.click(form.getByRole('button', { name: 'Trả chỗ' }))

  await waitFor(() => expect(writesTo(backend, '/occupancies/900/check-out')).toHaveLength(1))
  expect(writesTo(backend, '/occupancies/900/check-out')[0].body).toMatchObject({ lines: [{ label: 'Chìa khóa', qty: 1, outcome: 'OK' }] })
  const returned = within(await (await main()).findByRole('region', { name: 'Biên bản trả' }))
  expect(await returned.findByText('Chưa có mốc đối chiếu')).toBeInTheDocument()
})

test('checkOutCanMarkThePlaceForPreparing', async () => {
  mockShell()
  mockPeopleBackend({ people: [{ id: '70', fullName: 'Hùng' }] })
  const backend = mockStayBackend({ today: '2026-12-10', stays: [active] })
  const { user, form } = await open('Trả chỗ')

  await chooseStaff(user, form)
  await user.click(form.getByRole('checkbox', { name: 'Đánh dấu cần chuẩn bị' }))
  await user.click(form.getByRole('button', { name: 'Trả chỗ' }))
  expect(await form.findByText('Nhập việc cần chuẩn bị')).toBeInTheDocument()

  await user.type(form.getByRole('textbox', { name: 'Việc cần chuẩn bị' }), 'Thay khóa cửa')
  await user.click(form.getByRole('button', { name: 'Trả chỗ' }))
  await waitFor(() => expect(writesTo(backend, '/occupancies/900/check-out')).toHaveLength(1))
  expect(writesTo(backend, '/occupancies/900/check-out')[0].body).toMatchObject({ prep: { reason: 'Thay khóa cửa' } })
  expect(backend.preps).toHaveLength(1)
})

test('correctionSendsOnlyWhatChanged', async () => {
  mockShell()
  const backend = mockStayBackend({ today: '2026-12-10', stays: [active], handovers: [checkIn] })
  const { user } = renderApp({ route: '/w/7/stays/900', userId: '42' })
  const received = within(await (await main()).findByRole('region', { name: 'Biên bản nhận' }))
  await user.click(received.getByRole('button', { name: 'Đính chính' }))
  const form = within(await screen.findByRole('dialog', { name: 'Đính chính biên bản nhận' }))

  const keys = within(form.getByRole('group', { name: 'Chìa khóa' }))
  await user.clear(keys.getByRole('spinbutton', { name: 'Số lượng' }))
  await user.type(keys.getByRole('spinbutton', { name: 'Số lượng' }), '3')
  await user.click(form.getByRole('button', { name: 'Đính chính' }))
  expect(await form.findByText('Nhập lý do')).toBeInTheDocument()

  await user.type(form.getByRole('textbox', { name: 'Lý do' }), 'Gõ nhầm số chìa')
  await user.click(form.getByRole('button', { name: 'Đính chính' }))
  await waitFor(() => expect(writesTo(backend, '/handovers/10/correct')).toHaveLength(1))
  // Ô để trống hay không đổi là giữ nguyên, nên chỉ mục đã sửa được gửi.
  expect(writesTo(backend, '/handovers/10/correct')[0].body).toEqual({ version: 1, reason: 'Gõ nhầm số chìa', lines: [{ id: '11', qty: 3 }] })
  expect(await received.findByText('3')).toBeInTheDocument()
})
