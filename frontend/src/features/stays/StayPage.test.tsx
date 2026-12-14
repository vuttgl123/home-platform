import { screen, within } from '@testing-library/react'
import { expect, test } from 'vitest'

import { mockShell } from '@/test/handlers'
import { renderApp } from '@/test/render'
import { mockStayBackend } from '@/test/stayBackend'

async function main() {
  return within(await screen.findByRole('main'))
}

const binh = { personId: '56', personFullName: 'Trần Bình', placeId: '201', placeName: 'Phòng 201' }

test('showsStageDatesAndWarnings', async () => {
  mockShell()
  mockStayBackend({
    today: '2026-12-17',
    stays: [
      { id: '900', ...binh, stage: 'PLANNED', startDate: '2026-12-15', endDate: '2026-12-20', plannedStartDate: '2026-12-15', plannedEndDate: '2026-12-20' },
    ],
  })

  renderApp({ route: '/w/7/stays/900', userId: '42' })

  const view = await main()
  expect(await view.findByRole('heading', { name: 'Lượt ở Phòng 201' })).toBeInTheDocument()
  expect(view.getByText('Chờ nhận chỗ')).toBeInTheDocument()
  expect(view.getByText('Quá hạn nhận')).toBeInTheDocument()
  expect(view.getByText('Dự kiến 15/12/2026 – 20/12/2026')).toBeInTheDocument()
  expect(view.getByRole('link', { name: 'Phòng 201' })).toHaveAttribute('href', '/w/7/places/201')
  // Đường dẫn ở đầu trang và thẻ "Lượt" cùng dẫn về người.
  for (const link of view.getAllByRole('link', { name: 'Trần Bình' })) {
    expect(link).toHaveAttribute('href', '/w/7/people/56')
  }
})

test('showsEventsOldestFirst', async () => {
  mockShell()
  mockStayBackend({
    today: '2026-12-17',
    stays: [{ id: '900', ...binh, stage: 'PLANNED', startDate: '2026-12-15', endDate: '2026-12-20', plannedStartDate: '2026-12-15', plannedEndDate: '2026-12-20' }],
    events: [
      { id: '2', occupancyId: '900', kind: 'RESCHEDULED', fromStart: '2026-12-10', fromEnd: '2026-12-15', toStart: '2026-12-15', toEnd: '2026-12-20', reason: 'Khách đổi ngày', createdAt: '2026-12-05T03:00:00Z' },
      { id: '1', occupancyId: '900', kind: 'PLANNED', toStart: '2026-12-10', toEnd: '2026-12-15', createdAt: '2026-12-01T03:00:00Z' },
    ],
  })

  renderApp({ route: '/w/7/stays/900', userId: '42' })

  const log = within(await (await main()).findByRole('region', { name: 'Nhật ký' }))
  const entries = await log.findAllByRole('listitem')
  expect(entries).toHaveLength(2)
  expect(entries[0]).toHaveTextContent('Xếp chỗ')
  expect(entries[0]).toHaveTextContent('10/12/2026 – 15/12/2026')
  expect(entries[1]).toHaveTextContent('Dời lịch')
  expect(entries[1]).toHaveTextContent('10/12/2026 – 15/12/2026 → 15/12/2026 – 20/12/2026')
  expect(entries[1]).toHaveTextContent('Khách đổi ngày')
})

test('linksPreviousAndNextStay', async () => {
  mockShell()
  mockStayBackend({
    today: '2026-12-17',
    stays: [{ id: '900', ...binh, stage: 'ACTIVE', startDate: '2026-12-01', endDate: '2026-12-31', plannedStartDate: '2026-12-01', plannedEndDate: '2026-12-31', previousId: '800', nextId: '901' }],
  })

  renderApp({ route: '/w/7/stays/900', userId: '42' })

  const view = await main()
  expect(await view.findByRole('link', { name: 'Lượt trước' })).toHaveAttribute('href', '/w/7/stays/800')
  expect(view.getByRole('link', { name: 'Lượt sau' })).toHaveAttribute('href', '/w/7/stays/901')
  expect(view.getByText('Đã nhận chỗ')).toBeInTheDocument()
  expect(view.getByText('Nhận 01/12/2026')).toBeInTheDocument()
})

test('recordedRowExplainsDateMode', async () => {
  mockShell()
  mockStayBackend({
    today: '2026-12-17',
    stays: [{ id: '700', ...binh, stage: 'RECORDED', startDate: '2026-01-01', endDate: null }],
  })

  renderApp({ route: '/w/7/stays/700', userId: '42' })

  const view = await main()
  expect(await view.findByText('Ghi theo ngày')).toBeInTheDocument()
  expect(view.getByText(/trạng thái suy ra từ ngày/)).toBeInTheDocument()
  expect(view.getByText('Đang ở')).toBeInTheDocument()
  expect(view.getByText('Từ 01/01/2026')).toBeInTheDocument()
})

test('unknownStayShowsNotFound', async () => {
  mockShell()
  mockStayBackend({ today: '2026-12-17', stays: [] })

  renderApp({ route: '/w/7/stays/999', userId: '42' })

  expect(await (await main()).findByText('Lượt này không có, hoặc đã bị xoá.')).toBeInTheDocument()
})
