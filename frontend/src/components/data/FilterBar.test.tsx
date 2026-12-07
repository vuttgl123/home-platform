import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, beforeEach, expect, test } from 'vitest'

import { FilterBar } from './FilterBar'
import { FilterCheck } from './FilterCheck'
import { FilterSelect } from './FilterSelect'

const STATUSES = [
  { value: 'IN_USE', label: 'Đang dùng' },
  { value: 'BROKEN', label: 'Hỏng' },
]

function Example() {
  const [q, setQ] = useState('')
  const [status, setStatus] = useState<string | null>(null)
  const [room, setRoom] = useState(false)
  return (
    <>
      <FilterBar
        search={{ label: 'Tìm đồ', placeholder: 'Tên, mã…', value: q, onChange: setQ }}
        activeCount={(status ? 1 : 0) + (room ? 1 : 0)}
        onClear={() => {
          setStatus(null)
          setRoom(false)
        }}
      >
        <FilterSelect label="Trạng thái" any="Mọi trạng thái" options={STATUSES} value={status} onChange={setStatus} />
        <FilterCheck label="Còn chỗ" checked={room} onChange={setRoom} />
      </FilterBar>
      <output>{JSON.stringify({ q, status, room })}</output>
    </>
  )
}

const state = () => JSON.parse(screen.getByRole('status').textContent ?? '') as { q: string; status: string | null; room: boolean }

const WIDE = window.innerWidth
beforeEach(() => {
  window.innerWidth = WIDE
})
afterEach(() => {
  window.innerWidth = WIDE
})

test('wideScreensShowEveryFilterInTheBar', async () => {
  const user = userEvent.setup()
  render(<Example />)
  expect(screen.queryByRole('button', { name: /Bộ lọc/ })).not.toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Bỏ lọc' })).not.toBeInTheDocument()

  await user.type(screen.getByRole('searchbox', { name: 'Tìm đồ' }), 'tủ')
  await user.selectOptions(screen.getByRole('combobox', { name: 'Trạng thái' }), 'Hỏng')
  await user.click(screen.getByRole('checkbox', { name: 'Còn chỗ' }))
  expect(state()).toEqual({ q: 'tủ', status: 'BROKEN', room: true })

  await user.click(screen.getByRole('button', { name: 'Bỏ lọc' }))
  expect(state()).toEqual({ q: 'tủ', status: null, room: false })
})

test('choosingTheFirstOptionMeansNoFilter', async () => {
  const user = userEvent.setup()
  render(<Example />)
  const select = screen.getByRole('combobox', { name: 'Trạng thái' })
  await user.selectOptions(select, 'Hỏng')
  await user.selectOptions(select, 'Mọi trạng thái')
  expect(state().status).toBeNull()
})

test('phonesKeepTheSearchAndPutFiltersInASheet', async () => {
  window.innerWidth = 390
  const user = userEvent.setup()
  render(<Example />)
  expect(screen.getByRole('searchbox', { name: 'Tìm đồ' })).toBeInTheDocument()
  expect(screen.queryByRole('combobox', { name: 'Trạng thái' })).not.toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: 'Bộ lọc' }))
  const sheet = within(await screen.findByRole('dialog', { name: 'Bộ lọc' }))
  await user.selectOptions(sheet.getByRole('combobox', { name: 'Trạng thái' }), 'Hỏng')
  await user.click(sheet.getByRole('button', { name: 'Xem kết quả' }))

  // Đóng tấm trượt không mất điều kiện; nút nói đang bật mấy điều kiện.
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  expect(state().status).toBe('BROKEN')
  expect(screen.getByRole('button', { name: 'Bộ lọc, đang bật 1' })).toBeInTheDocument()
})
