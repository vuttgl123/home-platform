import { Fragment, type ReactNode } from 'react'
import { Link } from 'react-router'

import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from '@/components/ui/breadcrumb'

/**
 * Đầu trang của một bản ghi (địa điểm, người, món đồ).
 *
 * @param trail danh sách nó thuộc về, rồi các nơi chứa nó từ ngoài vào trong; tên của chính nó được thêm vào cuối
 * @param media ảnh bìa hay ảnh đại diện
 * @param facts vài điều nhận ra nó ngay; nhãn chỉ để đọc màn hình, giá trị trống thì bỏ qua
 * @param children báo trước về bản ghi (ví dụ "Đã gỡ ngày …")
 */
export function RecordHeader({
  trail,
  media,
  title,
  facts,
  actions,
  children,
}: {
  trail: { label: string; to: string }[]
  media?: ReactNode
  title: string
  facts: { label: string; value: ReactNode }[]
  actions?: ReactNode
  children?: ReactNode
}) {
  return (
    <header className="flex flex-col gap-3">
      <Breadcrumb aria-label="Đường dẫn">
        <BreadcrumbList>
          {trail.map((step) => (
            <Fragment key={step.to}>
              <BreadcrumbItem>
                <BreadcrumbLink render={<Link to={step.to} />}>{step.label}</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
            </Fragment>
          ))}
          <BreadcrumbItem>
            <BreadcrumbPage>{title}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3">
        <div className="flex min-w-0 flex-1 basis-48 items-center gap-4">
          {media}
          <div className="flex min-w-0 flex-col gap-1.5">
            <h1 className="text-2xl font-semibold tracking-tight break-words">{title}</h1>
            <dl className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-muted-foreground">
              {facts
                .filter((fact) => fact.value != null && fact.value !== '')
                .map((fact) => (
                  <div key={fact.label} className="flex items-center">
                    <dt className="sr-only">{fact.label}</dt>
                    <dd>{fact.value}</dd>
                  </div>
                ))}
            </dl>
          </div>
        </div>
        {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
      </div>
      {children}
    </header>
  )
}
