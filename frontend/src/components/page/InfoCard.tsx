import { cn } from 'cn'
import { useId, type ReactNode } from 'react'

import { Card } from '@/components/ui/card'

/** Lưới hai cột của các `InfoCard`; thẻ cuối đứng lẻ thì chiếm cả hàng, nên không có ô trống. */
export function InfoGrid({ children }: { children: ReactNode }) {
  return <div className="grid gap-4 lg:grid-cols-2 lg:[&>:last-child:nth-child(odd)]:col-span-full">{children}</div>
}

/**
 * Một khối nội dung có tiêu đề trên trang chi tiết (Thông tin, Địa chỉ, Mục tuỳ biến…). Là một
 * vùng có tên (role region) để công cụ đọc màn hình và test tìm được theo tiêu đề.
 */
export function InfoCard({ title, actions, children }: { title: string; actions?: ReactNode; children: ReactNode }) {
  const headingId = useId()
  return (
    <section aria-labelledby={headingId}>
      <Card className="h-full gap-3 px-5 py-4">
        <div className="flex items-center justify-between gap-2">
          <h2 id={headingId} className="font-semibold">
            {title}
          </h2>
          {actions}
        </div>
        {children}
      </Card>
    </section>
  )
}

/**
 * Một dòng nhãn và giá trị.
 * @property key khi hai dòng có thể trùng nhãn
 * @property muted thông tin không còn dùng: cả dòng chữ mờ
 */
export type InfoRow = { key?: string; label: string; value: ReactNode; muted?: boolean }

/** Các dòng nhãn và giá trị trong một khối; giá trị trống hiện "—". */
export function InfoList({ rows, className }: { rows: InfoRow[]; className?: string }) {
  return (
    <dl className={cn('grid grid-cols-[2fr_3fr] gap-x-4 gap-y-2 text-sm sm:grid-cols-[minmax(7rem,max-content)_1fr] sm:gap-x-6', className)}>
      {rows.map(({ key, label, value, muted }) => (
        <div key={key ?? label} data-muted={muted || undefined} className="group/row contents">
          <dt className="text-muted-foreground">{label}</dt>
          <dd className="min-w-0 break-words group-data-muted/row:text-muted-foreground">{value == null || value === '' ? '—' : value}</dd>
        </div>
      ))}
    </dl>
  )
}
