import type { ReactNode } from 'react'

import type { ApiError } from '@/api'
import { ErrorState } from '@/components/feedback/ErrorState'
import { RecordSkeleton } from '@/components/feedback/ListSkeleton'
import { NotFoundState } from '@/components/feedback/NotFoundState'
import { isId } from '@/lib/ids'

/**
 * Trang của một bản ghi trước khi có dữ liệu: `id` lạ hay bản ghi không có (404), lỗi có "Thử lại",
 * đang tải. Có dữ liệu thì dựng `children`.
 *
 * @param id lấy từ URL; không phải một id thì coi như không có, không hỏi máy chủ
 */
export function RecordView<T>({
  id,
  query,
  notFound,
  children,
}: {
  id: string | undefined
  query: { data: T | undefined; error: ApiError | null; refetch: () => Promise<unknown> }
  notFound: { description: string; homeHref: string }
  children: (record: T) => ReactNode
}) {
  if (!isId(id) || query.error?.isNotFound) return <NotFoundState {...notFound} />
  if (query.error) return <ErrorState error={query.error} onRetry={() => void query.refetch()} />
  if (query.data === undefined) return <RecordSkeleton />
  return <>{children(query.data)}</>
}
