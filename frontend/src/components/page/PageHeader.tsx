import type { ReactNode } from 'react'

/**
 * Đầu của một trang danh sách hay trang chức năng.
 * @param actions nút của trang; việc chính (nút màu) đặt cuối cùng
 */
export function PageHeader({ title, description, actions }: { title: string; description?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3">
      <div className="flex min-w-0 flex-1 basis-64 flex-col gap-2">
        <h1 className="page-title">{title}</h1>
        {description && <p className="supporting-text max-w-prose">{description}</p>}
      </div>
      {actions && <div className="flex min-w-0 flex-wrap items-center gap-2">{actions}</div>}
    </header>
  )
}
