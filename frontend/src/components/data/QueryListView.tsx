import type { ReactNode } from 'react'

import type { ApiError } from '@/api'
import { EmptyNote } from '@/components/feedback/EmptyState'
import { ErrorState } from '@/components/feedback/ErrorState'
import { ListSkeleton } from '@/components/feedback/ListSkeleton'

/**
 * Như `CursorListView`, cho danh sách tải một lần là đủ (`useQuery` trả về mảng).
 *
 * @param empty chữ khi trống, hoặc một `EmptyState` khi muốn mời làm gì đó
 */
export function QueryListView<T>({
  query,
  empty,
  children,
}: {
  query: { data: T[] | undefined; error: ApiError | null; refetch: () => unknown }
  empty: ReactNode
  children: (items: T[]) => ReactNode
}) {
  if (query.error) return <ErrorState error={query.error} onRetry={() => void query.refetch()} />
  if (query.data == null) return <ListSkeleton />
  if (query.data.length === 0) return typeof empty === 'string' ? <EmptyNote>{empty}</EmptyNote> : <>{empty}</>
  return <>{children(query.data)}</>
}
