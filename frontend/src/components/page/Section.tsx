import { cn } from 'cn'
import { ChevronRightIcon } from 'lucide-react'
import { useId, type ReactNode } from 'react'

import { ButtonLink } from '@/components/common/ButtonLink'
import { Button } from '@/components/ui/button'

/**
 * Một phần có tiêu đề của trang. Là một vùng có tên (role region) để công cụ đọc màn hình và test tìm
 * được theo tiêu đề.
 * @param id neo của phần trên URL (`#id`), để trang khác dẫn thẳng tới nó
 */
export function Section({
  id,
  title,
  description,
  actions,
  children,
  className,
}: {
  id?: string
  title: string
  description?: ReactNode
  actions?: ReactNode
  children: ReactNode
  className?: string
}) {
  const headingId = useId()
  return (
    <section id={id} aria-labelledby={headingId} className={cn('flex scroll-mt-20 flex-col gap-3', className)}>
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
        <div className="flex min-w-0 flex-col gap-0.5">
          <h2 id={headingId} className="text-base font-semibold tracking-tight">
            {title}
          </h2>
          {description && <p className="max-w-prose text-sm text-muted-foreground">{description}</p>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
      {children}
    </section>
  )
}

/** Liên kết ở đầu một phần ("Xem tất cả"): vùng bấm cao như nút nhỏ mà không đẩy tiêu đề xuống. */
export function SectionLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <ButtonLink to={to} variant="link" size="sm" className="my-[calc((1.5rem-var(--control-height-sm))/2)] px-0">
      {children}
    </ButtonLink>
  )
}

/** Phần ít xem, gập sẵn. Nơi gọi giữ trạng thái mở để chỉ tải dữ liệu khi cần; `children` chỉ dựng khi mở. */
export function CollapsibleSection({
  title,
  open,
  onOpenChange,
  children,
}: {
  title: string
  open: boolean
  onOpenChange: (open: boolean) => void
  children: ReactNode
}) {
  return (
    <div className="flex flex-col gap-3">
      <Button variant="ghost" className="-ml-2 w-fit px-2 text-base font-semibold" aria-expanded={open} onClick={() => onOpenChange(!open)}>
        <ChevronRightIcon className={cn('transition-transform motion-reduce:transition-none', open && 'rotate-90')} aria-hidden="true" />
        {title}
      </Button>
      {open && <section aria-label={title}>{children}</section>}
    </div>
  )
}

/** Hàng trên cùng của một tab: điều khiển bên trái, nút thêm bên phải. */
export function Toolbar({ children, actions }: { children?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      {children}
      {actions && <div className="ml-auto flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}
