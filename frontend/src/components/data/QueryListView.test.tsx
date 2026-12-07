import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'

import { ApiError } from '@/api'

import { FilterTabs } from './FilterTabs'
import { QueryListView } from './QueryListView'

function show(query: { data?: string[]; error?: ApiError | null; refetch?: () => void }) {
  return render(
    <QueryListView query={{ data: undefined, error: null, refetch: vi.fn(), ...query }} empty="Chưa có gì.">
      {(items) => <p>{items.join(', ')}</p>}
    </QueryListView>,
  )
}

test('showsAPlaceholderWhileLoading', () => {
  show({})
  expect(screen.getByLabelText('Đang tải')).toBeInTheDocument()
})

test('showsTheErrorWithARetry', async () => {
  const refetch = vi.fn()
  show({ error: new ApiError(500, 'Hỏng rồi'), refetch })
  expect(screen.getByText('Hỏng rồi')).toBeInTheDocument()
  await userEvent.setup().click(screen.getByRole('button', { name: 'Thử lại' }))
  expect(refetch).toHaveBeenCalledOnce()
})

test('tellsEmptyFromFilled', () => {
  const { unmount } = show({ data: [] })
  expect(screen.getByText('Chưa có gì.')).toBeInTheDocument()
  unmount()
  show({ data: ['a', 'b'] })
  expect(screen.getByText('a, b')).toBeInTheDocument()
})

test('filterTabsMarkTheChosenOneAndReportAChange', async () => {
  const onChange = vi.fn()
  render(
    <FilterTabs
      label="Loại bản ghi"
      tabs={[
        { value: 'PLACE', label: 'Địa điểm' },
        { value: 'ITEM', label: 'Đồ đạc' },
      ]}
      value="PLACE"
      onChange={onChange}
    />,
  )
  expect(screen.getByRole('tablist', { name: 'Loại bản ghi' })).toBeInTheDocument()
  expect(screen.getByRole('tab', { name: 'Địa điểm' })).toHaveAttribute('aria-selected', 'true')
  await userEvent.setup().click(screen.getByRole('tab', { name: 'Đồ đạc' }))
  expect(onChange).toHaveBeenCalledWith('ITEM')
})
