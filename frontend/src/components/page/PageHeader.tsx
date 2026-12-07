import type { ReactNode } from 'react'

/**
 * Khung của một trang: các phần xếp dọc, cách đều nhau.
 */
export function Page({ children }: { children: ReactNode }) {
  return <div className="flex flex-col gap-5">{children}</div>
}

/**
 * Đầu của một trang danh sách hay trang chức năng.
 * @param actions nút của trang; việc chính (nút màu) đặt cuối cùng
 */
export function PageHeader({ title, description, actions }: { title: string; description?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3">
      <div className="flex min-w-0 flex-col gap-1">
        <h1 className="text-2xl leading-9 font-semibold tracking-tight">{title}</h1>
        {description && <p className="max-w-prose text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  )
}
