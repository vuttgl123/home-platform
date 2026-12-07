import { Skeleton } from '@/components/ui/skeleton'

/** Chỗ giữ cho một danh sách đang tải, trên cùng bề mặt với danh sách thật nên trang không nhảy. */
export function ListSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="divide-y rounded-lg border bg-card" aria-label="Đang tải">
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="flex h-12 items-center gap-4 px-4">
          <Skeleton className="h-4 w-1/3" />
          <Skeleton className="h-4 w-1/5" />
          <Skeleton className="ml-auto h-4 w-16" />
        </div>
      ))}
    </div>
  )
}

/** Chỗ giữ cho đầu trang một bản ghi đang tải. */
export function RecordSkeleton() {
  return (
    <div className="flex flex-col gap-3" aria-label="Đang tải">
      <Skeleton className="h-4 w-48" />
      <Skeleton className="h-8 w-72 max-w-full" />
      <Skeleton className="h-5 w-40" />
    </div>
  )
}
