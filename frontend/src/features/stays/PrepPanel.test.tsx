import { screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'

import type { PlacePrep } from '@/features/stays'
import { placeType } from '@/test/fixtures'
import { mockShell } from '@/test/handlers'
import { mockPlaceBackend } from '@/test/placeBackend'
import { renderApp } from '@/test/render'
import { mockStayBackend } from '@/test/stayBackend'

// "Hôm nay" của giao diện trùng với backend giả: 10/12/2026.
beforeEach(() => vi.useFakeTimers({ shouldAdvanceTime: true, now: new Date('2026-12-10T05:00:00Z') }))
afterEach(() => vi.useRealTimers())

function setUp(preps: Partial<PlacePrep>[]) {
  mockShell({ placeTypes: [placeType()] })
  mockPlaceBackend([{ id: '201', name: 'Phòng 201' }])
  return mockStayBackend({ today: '2026-12-10', preps })
}

async function openPlace() {
  const app = renderApp({ route: '/w/7/places/201?tab=children', userId: '42' })
  const page = within(await screen.findByRole('main'))
  await page.findByRole('heading', { name: 'Phòng 201' })
  return { ...app, page }
}

test('readyPlaceShowsNothingAndCanBeFlagged', async () => {
  const backend = setUp([])
  const { user, page } = await openPlace()
  // Chờ danh sách điều kiện tải xong: chỗ chưa từng cần chuẩn bị thì không có khung nào.
  await waitFor(() => expect(backend.requests).toContain('/places/201/prep?all=true'))
  expect(page.queryByRole('region', { name: 'Chuẩn bị chỗ' })).not.toBeInTheDocument()

  await user.click(page.getByRole('button', { name: 'Đánh dấu cần chuẩn bị' }))
  const form = within(await screen.findByRole('dialog', { name: 'Đánh dấu cần chuẩn bị' }))
  await user.click(form.getByRole('button', { name: 'Thêm' }))
  expect(await form.findByText('Nhập việc cần chuẩn bị')).toBeInTheDocument()

  await user.type(form.getByRole('textbox', { name: 'Việc cần chuẩn bị' }), 'Sơn lại tường')
  await user.type(form.getByLabelText('Hạn'), '2026-12-14')
  await user.click(form.getByRole('button', { name: 'Thêm' }))

  await waitFor(() => expect(backend.writes).toHaveLength(1))
  expect(backend.writes[0]).toEqual({ method: 'POST', path: '/places/201/prep', body: { reason: 'Sơn lại tường', dueOn: '2026-12-14' } })
  const panel = within(await page.findByRole('region', { name: 'Chuẩn bị chỗ' }))
  expect(panel.getByText('Cần chuẩn bị')).toBeInTheDocument()
  expect(panel.getByText('Sơn lại tường')).toBeInTheDocument()
  expect(panel.getByText('Hạn 14/12/2026')).toBeInTheDocument()
})

test('openConditionsListAndClear', async () => {
  const backend = setUp([
    { id: '1', placeId: '201', reason: 'Sơn lại tường' },
    { id: '2', placeId: '201', reason: 'Thay khóa cửa', assigneeId: '70', assigneeName: 'Hùng' },
  ])
  const { user, page } = await openPlace()
  const panel = within(await page.findByRole('region', { name: 'Chuẩn bị chỗ' }))
  expect(await panel.findByText('Sơn lại tường')).toBeInTheDocument()
  expect(panel.getByText('Hùng')).toBeInTheDocument()

  await clear(user, panel, 'Sơn lại tường')
  await waitFor(() => expect(backend.writes).toHaveLength(1))
  expect(backend.writes[0]).toEqual({ method: 'POST', path: '/place-preps/1/clear', body: { version: 1, clearedOn: '2026-12-10' } })
  // Còn một điều kiện mở: vẫn cần chuẩn bị.
  await waitFor(() => expect(panel.queryByRole('button', { name: 'Xác nhận xong Sơn lại tường' })).not.toBeInTheDocument())
  expect(panel.getByText('Cần chuẩn bị')).toBeInTheDocument()

  await clear(user, panel, 'Thay khóa cửa')
  expect(await panel.findByText('Sẵn sàng')).toBeInTheDocument()
  expect(panel.queryByText('Cần chuẩn bị')).not.toBeInTheDocument()
  expect(panel.getAllByText('Xong 10/12/2026')).toHaveLength(2)
})

async function clear(user: ReturnType<typeof renderApp>['user'], panel: ReturnType<typeof within>, reason: string) {
  await user.click(panel.getByRole('button', { name: `Xác nhận xong ${reason}` }))
  const form = within(await screen.findByRole('dialog', { name: 'Xác nhận xong' }))
  expect(form.getByLabelText(/^Ngày xong/)).toHaveValue('2026-12-10')
  await user.click(form.getByRole('button', { name: 'Xác nhận xong' }))
  await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Xác nhận xong' })).not.toBeInTheDocument())
}
