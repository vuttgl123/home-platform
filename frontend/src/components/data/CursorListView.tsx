import type { ReactNode } from 'react'

import type { CursorList } from '@/api'
import { EmptyNote } from '@/components/feedback/EmptyState'
import { ErrorState } from '@/components/feedback/ErrorState'
import { ListSkeleton } from '@/components/feedback/ListSkeleton'

import { LoadMoreButton } from './LoadMoreButton'

/**
 * Bốn trạng thái của một danh sách tải dần: đang tải trang đầu, lỗi (có "Thử lại"), trống, và có dữ
 * liệu kèm "Tải thêm". Trang chỉ vẽ phần có dữ liệu.
 *
 * @param empty chữ khi trống, hoặc một `EmptyState` khi muốn mời làm gì đó
 */
export function CursorListView<T>({
  list,
  empty,
  children,
}: {
  list: CursorList<T>
  empty: ReactNode
  children: (items: T[]) => ReactNode
}) {
  if (list.isLoading) return <ListSkeleton />
  if (list.error) return <ErrorState error={list.error} onRetry={list.refetch} />
  if (list.items.length === 0) return typeof empty === 'string' ? <EmptyNote>{empty}</EmptyNote> : <>{empty}</>
  return (
    <div className="flex flex-col gap-2">
      {children(list.items)}
      {list.hasMore && <LoadMoreButton onClick={list.loadMore} isLoading={list.isLoadingMore} />}
    </div>
  )
}
