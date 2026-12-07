import { cn } from 'cn'
import type { ComponentProps } from 'react'
import { Link } from 'react-router'

/**
 * Liên kết chính của một dòng trong `DataTable`: mở bản ghi của dòng đó. Bấm vào chỗ trống của dòng
 * cũng đi theo liên kết này, nên mỗi dòng có nhiều nhất một.
 */
export function RowLink({ className, ...props }: ComponentProps<typeof Link>) {
  return <Link data-row-link="" className={cn('font-medium text-foreground hover:text-primary hover:underline', className)} {...props} />
}
