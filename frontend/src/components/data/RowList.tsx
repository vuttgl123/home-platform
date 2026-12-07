import { cn } from 'cn'
import type { ComponentProps } from 'react'
import { Link } from 'react-router'

/** Danh sách dòng trên cùng một bề mặt với `DataTable`, cho dữ liệu không chia thành cột. */
export function RowList({ ordered = false, className, ...props }: ComponentProps<'ul'> & { ordered?: boolean }) {
  const List = (ordered ? 'ol' : 'ul') as 'ul'
  return <List className={cn('flex flex-col divide-y overflow-hidden rounded-lg border bg-card', className)} {...props} />
}

/** Nội dung của một dòng là một liên kết: cả dòng bấm được. Đặt trong một `<li>`. */
export function RowListLink({ className, ...props }: ComponentProps<typeof Link>) {
  return (
    <Link
      className={cn('flex min-h-12 items-center gap-3 px-4 py-2.5 transition-colors outline-none hover:bg-muted/50 focus-visible:bg-muted', className)}
      {...props}
    />
  )
}

/** Nội dung của một dòng là một nút: cả dòng mở một hộp thoại. Đặt trong một `<li>`. */
export function RowListButton({ className, ...props }: ComponentProps<'button'>) {
  return (
    <button
      type="button"
      className={cn('min-h-12 cursor-pointer px-4 py-2.5 text-left transition-colors outline-none hover:bg-muted/50 focus-visible:bg-muted', className)}
      {...props}
    />
  )
}
