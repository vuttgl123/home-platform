import { screen, waitFor, within } from '@testing-library/react'
import { expect, test } from 'vitest'

import type { Occupancy } from '@/features/people'
import { mockShell } from '@/test/handlers'
import { renderApp } from '@/test/render'
import { mockStayBackend } from '@/test/stayBackend'

import type { StayDocument } from './types'

const active: Partial<Occupancy> = {
  id: '900',
  personId: '56',
  personFullName: 'Trần Bình',
  placeId: '201',
  placeName: 'Phòng 201',
  stage: 'ACTIVE',
  startDate: '2026-12-01',
  endDate: '2026-12-31',
  plannedStartDate: '2026-12-01',
  plannedEndDate: '2026-12-31',
}

const contract: Partial<StayDocument> = {
  id: '31',
  occupancyId: '900',
  docType: 'Hợp đồng',
  refNo: 'HĐ-12/2026',
  validFrom: '2026-12-01',
  validUntil: '2027-01-31',
  deposit: '5000000',
}

async function openDocuments(documents: Partial<StayDocument>[]) {
  mockShell()
  const backend = mockStayBackend({ today: '2026-12-10', stays: [active], documents })
  const { user } = renderApp({ route: '/w/7/stays/900', userId: '42' })
  const section = within(await within(await screen.findByRole('main')).findByRole('region', { name: 'Giấy tờ' }))
  return { user, backend, section }
}

test('documentsShowExpiryAndDeposit', async () => {
  const { user, backend, section } = await openDocuments([contract])
  expect(await section.findByText('Hợp đồng · HĐ-12/2026')).toBeInTheDocument()
  expect(section.getByText('Hiệu lực 01/12/2026')).toBeInTheDocument()
  expect(section.getByText('Hết hạn 31/01/2027')).toBeInTheDocument()
  expect(section.getByText('Cọc 5.000.000 ₫')).toBeInTheDocument()

  await user.click(section.getByRole('button', { name: 'Thêm giấy tờ' }))
  const form = within(await screen.findByRole('dialog', { name: 'Thêm giấy tờ' }))
  await user.type(form.getByRole('combobox', { name: 'Loại' }), 'Tạm trú')
  await user.type(form.getByLabelText('Ngày hiệu lực'), '2026-12-02')
  await user.type(form.getByLabelText('Ngày hết hạn'), '2026-12-01')
  await user.type(form.getByRole('textbox', { name: 'Tiền cọc (₫)' }), '1,5')
  await user.click(form.getByRole('button', { name: 'Thêm' }))
  expect(await form.findByText('Không được trước 02/12/2026')).toBeInTheDocument()
  expect(form.getByText('Số nguyên đồng, ví dụ 1.250.000')).toBeInTheDocument()
  expect(backend.writes).toHaveLength(0)

  await user.clear(form.getByLabelText('Ngày hết hạn'))
  await user.type(form.getByLabelText('Ngày hết hạn'), '2027-06-01')
  await user.clear(form.getByRole('textbox', { name: 'Tiền cọc (₫)' }))
  await user.type(form.getByRole('textbox', { name: 'Tiền cọc (₫)' }), '1.500.000')
  await user.click(form.getByRole('button', { name: 'Thêm' }))

  await waitFor(() => expect(backend.writes).toHaveLength(1))
  expect(backend.writes[0]).toEqual({
    method: 'POST',
    path: '/occupancies/900/documents',
    body: { docType: 'Tạm trú', validFrom: '2026-12-02', validUntil: '2027-06-01', deposit: '1500000' },
  })
  expect(await section.findByText('Tạm trú')).toBeInTheDocument()
  expect(section.getByText('Cọc 1.500.000 ₫')).toBeInTheDocument()
})

test('renewKeepsTheOldOne', async () => {
  const { user, backend, section } = await openDocuments([contract])
  await user.click(await section.findByRole('button', { name: 'Thao tác với Hợp đồng · HĐ-12/2026' }))
  await user.click(await screen.findByRole('menuitem', { name: 'Gia hạn' }))
  const form = within(await screen.findByRole('dialog', { name: 'Gia hạn giấy tờ' }))

  // Gia hạn giữ loại, số tham chiếu và tiền cọc của dòng cũ; ngày mới bắt đầu sau ngày hết hạn cũ.
  expect(form.getByRole('combobox', { name: 'Loại' })).toHaveValue('Hợp đồng')
  expect(form.getByRole('textbox', { name: 'Tiền cọc (₫)' })).toHaveValue('5.000.000')
  expect(form.getByLabelText('Ngày hiệu lực')).toHaveValue('2027-02-01')
  await user.type(form.getByLabelText('Ngày hết hạn'), '2027-07-31')
  await user.click(form.getByRole('button', { name: 'Gia hạn' }))

  await waitFor(() => expect(backend.writes).toHaveLength(1))
  expect(backend.writes[0]).toEqual({
    method: 'POST',
    path: '/stay-documents/31/renew',
    body: { version: 1, docType: 'Hợp đồng', refNo: 'HĐ-12/2026', validFrom: '2027-02-01', validUntil: '2027-07-31', deposit: '5000000' },
  })
  expect(await section.findByText('Hết hạn 31/07/2027')).toBeInTheDocument()
  // Dòng cũ vẫn tra được, có nhãn đã gia hạn và không gia hạn lần nữa.
  const old = within(section.getByText('Hết hạn 31/01/2027').closest('li')!)
  expect(old.getByText('Đã gia hạn')).toBeInTheDocument()
  await user.click(old.getByRole('button', { name: 'Thao tác với Hợp đồng · HĐ-12/2026' }))
  expect(screen.queryByRole('menuitem', { name: 'Gia hạn' })).not.toBeInTheDocument()
})
