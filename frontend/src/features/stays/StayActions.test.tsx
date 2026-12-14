import { screen, waitFor, within } from '@testing-library/react'
import { expect, test } from 'vitest'

import type { Occupancy } from '@/features/people'
import { mockShell } from '@/test/handlers'
import { mockPlaceBackend } from '@/test/placeBackend'
import { renderApp } from '@/test/render'
import { mockStayBackend } from '@/test/stayBackend'

async function main() {
  return within(await screen.findByRole('main'))
}

const binh = { id: '900', personId: '56', personFullName: 'Trần Bình', placeId: '201', placeName: 'Phòng 201' }
const planned: Partial<Occupancy> = {
  ...binh,
  stage: 'PLANNED',
  startDate: '2026-12-15',
  endDate: '2026-12-20',
  plannedStartDate: '2026-12-15',
  plannedEndDate: '2026-12-20',
}
const active: Partial<Occupancy> = { ...planned, stage: 'ACTIVE', startDate: '2026-12-01', endDate: '2026-12-31' }

/** Tên các thao tác của lượt: nút trên thanh, rồi các mục của menu "Thao tác khác". */
async function actionsOf(stay: Partial<Occupancy>) {
  mockShell()
  mockStayBackend({ today: '2026-12-10', stays: [stay] })
  const { user } = renderApp({ route: '/w/7/stays/900', userId: '42' })
  const bar = within(await (await main()).findByRole('group', { name: 'Thao tác với lượt' }))
  const names = bar.getAllByRole('button').map((button) => button.getAttribute('aria-label') ?? button.textContent)
  const more = bar.queryByRole('button', { name: 'Thao tác khác' })
  if (more) {
    await user.click(more)
    names.push(...(await screen.findAllByRole('menuitem')).map((item) => item.textContent))
  }
  return names.filter((name) => name !== 'Thao tác khác')
}

test('actionsFollowTheStage', async () => {
  expect(await actionsOf(planned)).toEqual(['Nhận chỗ', 'Dời lịch / đổi chỗ', 'Ghi liên hệ', 'Hủy lượt'])
})

test('activeStayCanBeReturnedExtendedOrMoved', async () => {
  expect(await actionsOf(active)).toEqual(['Trả chỗ', 'Gia hạn', 'Chuyển chỗ', 'Báo đã dọn', 'Ghi liên hệ', 'Đính chính ngày'])
})

test('endedStayCanOnlyBeCorrected', async () => {
  expect(await actionsOf({ ...active, stage: 'ENDED', endDate: '2026-12-05' })).toEqual(['Đính chính ngày'])
})

test('cancelledStayCanBeReinstated', async () => {
  expect(await actionsOf({ ...planned, stage: 'CANCELLED' })).toEqual(['Khôi phục'])
})

test('recordedCurrentRowCanBeReturned', async () => {
  expect(await actionsOf({ ...binh, stage: 'RECORDED', startDate: '2026-01-01', endDate: null })).toEqual(['Trả chỗ'])
})

test('cancelNeedsAReason', async () => {
  mockShell()
  const backend = mockStayBackend({ today: '2026-12-10', stays: [planned] })
  const { user } = renderApp({ route: '/w/7/stays/900', userId: '42' })
  const bar = within(await (await main()).findByRole('group', { name: 'Thao tác với lượt' }))
  await user.click(bar.getByRole('button', { name: 'Thao tác khác' }))
  await user.click(await screen.findByRole('menuitem', { name: 'Hủy lượt' }))
  const form = within(await screen.findByRole('dialog', { name: 'Hủy lượt' }))

  await user.click(form.getByRole('button', { name: 'Hủy lượt' }))
  expect(await form.findByText('Nhập lý do')).toBeInTheDocument()
  expect(backend.writes).toHaveLength(0)

  await user.type(form.getByRole('textbox', { name: 'Lý do' }), 'Khách báo không đến')
  await user.click(form.getByRole('button', { name: 'Hủy lượt' }))
  await waitFor(() =>
    expect(backend.writes).toEqual([{ method: 'POST', path: '/occupancies/900/cancel', body: { version: 1, reason: 'Khách báo không đến' } }]),
  )
  expect(await (await main()).findByText('Đã hủy')).toBeInTheDocument()
})

test('moveLinksTheNewStay', async () => {
  mockShell()
  mockPlaceBackend([{ id: '202', name: 'Phòng 202' }])
  const backend = mockStayBackend({ today: '2026-12-10', capacities: { '202': 2 }, stays: [active] })
  const { user } = renderApp({ route: '/w/7/stays/900', userId: '42' })
  const bar = within(await (await main()).findByRole('group', { name: 'Thao tác với lượt' }))
  await user.click(bar.getByRole('button', { name: 'Thao tác khác' }))
  await user.click(await screen.findByRole('menuitem', { name: 'Chuyển chỗ' }))
  const form = within(await screen.findByRole('dialog', { name: 'Chuyển chỗ' }))

  await user.type(form.getByRole('searchbox', { name: 'Tìm địa điểm' }), 'Phòng')
  await user.click(await form.findByRole('radio', { name: /Phòng 202/ }))
  // Ô bắt buộc có dấu * trong nhãn, nên tìm theo đầu nhãn.
  await user.clear(form.getByLabelText(/^Ngày nhận chỗ mới/))
  await user.type(form.getByLabelText(/^Ngày nhận chỗ mới/), '2026-12-12')
  await user.clear(form.getByLabelText(/^Ngày ở cuối chỗ cũ/))
  await user.type(form.getByLabelText(/^Ngày ở cuối chỗ cũ/), '2026-12-12')
  await user.type(form.getByRole('textbox', { name: 'Lý do' }), 'Đổi sang phòng rộng hơn')
  await user.click(form.getByRole('button', { name: 'Chuyển chỗ' }))

  await waitFor(() => expect(backend.writes).toHaveLength(1))
  expect(backend.writes[0]).toMatchObject({
    path: '/occupancies/900/move',
    body: { version: 1, placeId: '202', plannedStartDate: '2026-12-12', leaveOn: '2026-12-12', reason: 'Đổi sang phòng rộng hơn' },
  })
  expect(await (await main()).findByRole('link', { name: 'Lượt sau' })).toHaveAttribute('href', '/w/7/stays/8000')
})
