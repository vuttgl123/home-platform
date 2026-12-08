import { Fragment } from 'react'
import { Link } from 'react-router'

import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from '@/components/ui/breadcrumb'

/** Đường dẫn từ ngoài vào trong; bấm một bước để đi lên. `current` là nơi đang đứng, không bấm được. */
export function Trail({ label, steps, current }: { label: string; steps: { label: string; to: string }[]; current: string }) {
  return (
    <Breadcrumb aria-label={label}>
      <BreadcrumbList>
        {steps.map((step) => (
          <Fragment key={step.to}>
            <BreadcrumbItem>
              <BreadcrumbLink render={<Link to={step.to} />}>{step.label}</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
          </Fragment>
        ))}
        <BreadcrumbItem>
          <BreadcrumbPage>{current}</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  )
}
