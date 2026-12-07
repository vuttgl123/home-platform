import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createPortal } from 'react-dom'
import { MemoryRouter, useLocation } from 'react-router'
import { expect, test, vi } from 'vitest'

import { Button } from '@/components/ui/button'

import { DataTable, type Column } from './DataTable'
import { RowLink } from './RowLink'

type Row = { id: string; name: string; count: number }

const ROWS: Row[] = [
  { id: '1', name: 'Tủ lạnh', count: 1 },
  { id: '2', name: 'Ghế', count: 4 },
]

const COLUMNS: Column<Row>[] = [
  { header: 'Tên', phone: 'title', cell: (row) => <RowLink to={`/items/${row.id}`}>{row.name}</RowLink> },
  { header: 'Số lượng', align: 'end', cell: (row) => row.count },
]

function Where() {
  return <p data-testid="where">{useLocation().pathname}</p>
}

test('showsHeadersAndOneRowPerRecord', () => {
  render(<DataTable label="Đồ đạc" columns={COLUMNS} rows={ROWS} />, { wrapper: MemoryRouter })
  const table = within(screen.getByRole('table', { name: 'Đồ đạc' }))
  expect(table.getAllByRole('columnheader').map((header) => header.textContent)).toEqual(['Tên', 'Số lượng'])
  expect(table.getByRole('row', { name: 'Tủ lạnh 1' })).toBeInTheDocument()
  expect(table.getByRole('link', { name: 'Ghế' })).toHaveAttribute('href', '/items/2')
})

test('missingValuesShowADash', () => {
  const columns: Column<Row>[] = [COLUMNS[0], { header: 'Nhóm', cell: () => null }]
  render(<DataTable label="Đồ đạc" columns={columns} rows={[ROWS[0]]} />, { wrapper: MemoryRouter })
  expect(screen.getByRole('row', { name: 'Tủ lạnh —' })).toBeInTheDocument()
})

test('actionsInARowDoNotOpenTheRow', async () => {
  const user = userEvent.setup()
  const onClick = vi.fn()
  render(
    <MemoryRouter initialEntries={['/items']}>
      <DataTable label="Đồ đạc" columns={COLUMNS} rows={[ROWS[0]]} actions={() => <Button onClick={onClick}>Sửa</Button>} />
      <Where />
    </MemoryRouter>,
  )
  expect(screen.getByRole('columnheader', { name: 'Thao tác' })).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Sửa' }))
  expect(onClick).toHaveBeenCalledOnce()
  expect(screen.getByTestId('where').textContent).toBe('/items')
})

test('clickingAnywhereElseInTheRowOpensIt', async () => {
  const user = userEvent.setup()
  render(
    <MemoryRouter initialEntries={['/items']}>
      <DataTable label="Đồ đạc" columns={COLUMNS} rows={ROWS} />
      <Where />
    </MemoryRouter>,
  )
  await user.click(screen.getByRole('cell', { name: '4' }))
  expect(screen.getByTestId('where')).toHaveTextContent('/items/2')
})

test('clicksInsideADialogOpenedFromARowDoNotOpenTheRow', async () => {
  const user = userEvent.setup()
  render(
    <MemoryRouter initialEntries={['/items']}>
      <DataTable label="Đồ đạc" columns={COLUMNS} rows={[ROWS[0]]} actions={() => createPortal(<p>Trong hộp thoại</p>, document.body)} />
      <Where />
    </MemoryRouter>,
  )
  await user.click(screen.getByText('Trong hộp thoại'))
  expect(screen.getByTestId('where').textContent).toBe('/items')
})

test('footerCellsFollowTheColumns', () => {
  const columns: Column<Row>[] = [
    { ...COLUMNS[0], footer: 'Tổng' },
    { ...COLUMNS[1], footer: 5 },
  ]
  render(<DataTable label="Đồ đạc" columns={columns} rows={ROWS} />, { wrapper: MemoryRouter })
  expect(screen.getByRole('row', { name: 'Tổng 5' })).toBeInTheDocument()
})
