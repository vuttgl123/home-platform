import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'

import { ApiError, type CursorList } from '@/api'

import { CursorListView } from './CursorListView'

type Row = { id: string; name: string }

function list(change: Partial<CursorList<Row>> = {}): CursorList<Row> {
  return {
    items: [],
    hasMore: false,
    loadMore: vi.fn(),
    isLoading: false,
    isLoadingMore: false,
    isLoaded: true,
    error: null,
    refetch: vi.fn(),
    ...change,
  }
}

const names = (items: Row[]) => <p>{items.map((item) => item.name).join(', ')}</p>

test('firstPageLoadingShowsASkeleton', () => {
  render(<CursorListView list={list({ isLoading: true })} empty="Trống">{names}</CursorListView>)
  expect(screen.getByLabelText('Đang tải')).toBeInTheDocument()
  expect(screen.queryByText('Trống')).not.toBeInTheDocument()
})

test('errorOffersRetry', async () => {
  const user = userEvent.setup()
  const refetch = vi.fn()
  const error = Object.assign(new Error('x'), { detail: 'Máy chủ bận' }) as unknown as ApiError
  render(<CursorListView list={list({ error, refetch })} empty="Trống">{names}</CursorListView>)
  await user.click(screen.getByRole('button', { name: 'Thử lại' }))
  expect(refetch).toHaveBeenCalledOnce()
})

test('emptyListShowsTheMessage', () => {
  render(<CursorListView list={list()} empty="Chưa có món nào.">{names}</CursorListView>)
  expect(screen.getByText('Chưa có món nào.')).toBeInTheDocument()
})

test('moreItemsCanBeLoaded', async () => {
  const user = userEvent.setup()
  const loadMore = vi.fn()
  const items = [{ id: '1', name: 'Tủ' }, { id: '2', name: 'Ghế' }]
  render(<CursorListView list={list({ items, hasMore: true, loadMore })} empty="Trống">{names}</CursorListView>)
  expect(screen.getByText('Tủ, Ghế')).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Tải thêm' }))
  expect(loadMore).toHaveBeenCalledOnce()
})
