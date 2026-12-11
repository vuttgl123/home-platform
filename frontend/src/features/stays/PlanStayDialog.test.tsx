import { screen, waitFor, within } from '@testing-library/react'
import type { UserEvent } from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { MemoryRouter } from 'react-router'
import { expect, test } from 'vitest'

import { setCurrentUser } from '@/api'
import { renderWithProviders } from '@/test/render'
import { server } from '@/test/server'
import { mockStayBackend } from '@/test/stayBackend'

import { PlanStayDialog } from './components/PlanStayDialog'

const room = { id: '201', name: 'Phòng 201' }
const binh = { id: '56', fullName: 'Trần Bình' }

/** Phòng 201 sức chứa 2: An ở cả tháng 12, Chi chờ nhận 19–20/12. */
const busy = [
  { id: '1', placeId: '201', personId: '60', stage: 'ACTIVE' as const, startDate: '2026-12-01', endDate: '2026-12-31' },
  {
    id: '2',
    placeId: '201',
    personId: '61',
    stage: 'PLANNED' as const,
    startDate: '2026-12-19',
    endDate: '2026-12-20',
    plannedStartDate: '2026-12-19',
    plannedEndDate: '2026-12-20',
  },
]

function openPlan() {
  // Hộp thoại rời không qua phiên của ứng dụng, nên tự đặt người gọi.
  setCurrentUser('42')
  const app = renderWithProviders(
    <MemoryRouter>
      <PlanStayDialog ws="7" open onOpenChange={() => {}} place={room} person={binh} />
    </MemoryRouter>,
  )
  return { ...app, form: within(screen.getByRole('dialog', { name: 'Xếp chỗ' })) }
}

async function fillDates(user: UserEvent, form: ReturnType<typeof within>, start: string, end: string) {
  // Ô bắt buộc có dấu * trong nhãn, nên tìm theo đầu nhãn.
  const first = form.getByLabelText(/^Ngày nhận dự kiến/)
  await user.clear(first)
  await user.type(first, start)
  await user.type(form.getByLabelText('Ngày cuối dự kiến'), end)
}

const plans = (backend: ReturnType<typeof mockStayBackend>) => backend.writes.filter((write) => write.path === '/occupancies/plan')

test('planAsksForAReasonWhenFull', async () => {
  const backend = mockStayBackend({ today: '2026-12-10', capacities: { '201': 2 }, stays: busy })
  // Câu kiểm trước khi gửi trả bản cũ (người khác vừa xếp chỗ): chỉ 409 lúc gửi mới cho biết đã đầy.
  server.use(http.get('/api/registry/places/:id/capacity-check', () => HttpResponse.json({ capacity: 2, peak: 1, fullRanges: [] })))
  const { user, form } = openPlan()
  await fillDates(user, form, '2026-12-15', '2026-12-20')
  await user.click(form.getByRole('button', { name: 'Xếp chỗ' }))

  expect(await form.findByText('Ngày đầy: 19/12/2026 – 20/12/2026')).toBeInTheDocument()
  await user.type(form.getByRole('textbox', { name: 'Lý do vượt sức chứa' }), 'Ở ghép tạm hai đêm')
  await user.click(form.getByRole('button', { name: 'Xếp chỗ' }))

  await waitFor(() => expect(plans(backend)).toHaveLength(2))
  expect(plans(backend)[0].body).not.toHaveProperty('overCapacityReason')
  expect(plans(backend)[1].body).toMatchObject({
    placeId: '201',
    personId: '56',
    relation: 'RESIDENT',
    plannedStartDate: '2026-12-15',
    plannedEndDate: '2026-12-20',
    overCapacityReason: 'Ở ghép tạm hai đêm',
  })
  expect(backend.stays.get('8000')?.stage).toBe('PLANNED')
})

test('planShowsFullDaysBeforeSaving', async () => {
  const backend = mockStayBackend({ today: '2026-12-10', capacities: { '201': 2 }, stays: busy })
  const { user, form } = openPlan()
  await fillDates(user, form, '2026-12-15', '2026-12-20')

  expect(await form.findByText('Ngày đầy: 19/12/2026 – 20/12/2026')).toBeInTheDocument()
  await user.click(form.getByRole('button', { name: 'Xếp chỗ' }))

  expect(await form.findByText('Nhập lý do vượt sức chứa')).toBeInTheDocument()
  expect(plans(backend)).toHaveLength(0)
})

test('unsetCapacityNeedsConfirmation', async () => {
  const backend = mockStayBackend({ today: '2026-12-10', capacities: { '201': null } })
  const { user, form } = openPlan()
  await fillDates(user, form, '2026-12-15', '2026-12-20')

  expect(await form.findByText(/Chưa đặt sức chứa/)).toBeInTheDocument()
  await user.click(form.getByRole('button', { name: 'Xếp chỗ' }))
  expect(await form.findByText('Đánh dấu khi đã kiểm tra chỗ thực tế')).toBeInTheDocument()
  expect(plans(backend)).toHaveLength(0)

  await user.click(form.getByRole('checkbox', { name: 'Tôi đã kiểm tra chỗ thực tế' }))
  await user.click(form.getByRole('button', { name: 'Xếp chỗ' }))
  await waitFor(() => expect(plans(backend)).toHaveLength(1))
})

test('zeroCapacityBlocks', async () => {
  const backend = mockStayBackend({ today: '2026-12-10', capacities: { '201': 0 } })
  const { user, form } = openPlan()
  await fillDates(user, form, '2026-12-15', '2026-12-20')

  expect(await form.findByText('Phòng 201 không nhận người ở (sức chứa 0).')).toBeInTheDocument()
  expect(form.getByRole('button', { name: 'Xếp chỗ' })).toBeDisabled()
  expect(plans(backend)).toHaveLength(0)
})
