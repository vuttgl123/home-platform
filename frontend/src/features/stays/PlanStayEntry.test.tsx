import { screen, within } from '@testing-library/react'
import { expect, test } from 'vitest'

import { placeType } from '@/test/fixtures'
import { mockShell } from '@/test/handlers'
import { mockPeopleBackend } from '@/test/peopleBackend'
import { mockPlaceBackend } from '@/test/placeBackend'
import { renderApp } from '@/test/render'

function setUp() {
  mockShell({ placeTypes: [placeType()] })
  mockPlaceBackend([{ id: '301', name: 'P301' }])
  mockPeopleBackend({ people: [{ id: '55', fullName: 'Nguyễn An' }], placeNames: { '301': 'P301' } })
}

async function main() {
  return within(await screen.findByRole('main'))
}

test('placePeopleTabPlansAStayHere', async () => {
  setUp()
  const { user } = renderApp({ route: '/w/7/places/301?tab=people', userId: '42' })
  const view = await main()
  // Cách ghi theo ngày cũ vẫn còn.
  expect(await view.findByRole('button', { name: 'Thêm người ở' })).toBeInTheDocument()

  await user.click(view.getByRole('button', { name: 'Xếp chỗ' }))

  const dialog = await screen.findByRole('dialog', { name: 'Xếp chỗ' })
  expect(within(dialog).getByText('Tại P301')).toBeInTheDocument()
  // Chỗ đã cố định; chỉ còn chọn người.
  expect(within(dialog).queryByRole('searchbox', { name: 'Tìm địa điểm' })).not.toBeInTheDocument()
})

test('personPlacesTabPlansAStayForThem', async () => {
  setUp()
  const { user } = renderApp({ route: '/w/7/people/55?tab=places', userId: '42' })
  const view = await main()
  expect(await view.findByRole('button', { name: 'Thêm nơi ở' })).toBeInTheDocument()

  await user.click(view.getByRole('button', { name: 'Xếp chỗ' }))

  const dialog = within(await screen.findByRole('dialog', { name: 'Xếp chỗ' }))
  expect(dialog.getByText('Nguyễn An')).toBeInTheDocument()
  expect(dialog.getByRole('searchbox', { name: 'Tìm địa điểm' })).toBeInTheDocument()
})
