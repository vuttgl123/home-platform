import { cn } from 'cn'

/** Dáng chung của các ô trong `FilterBar`; đang lọc (`active`) thì viền và nền mang màu chính. */
export function filterControl(active: boolean, className?: string) {
  return cn(
    'flex h-(--control-height) max-w-full items-center rounded-lg border border-input bg-card text-sm transition-colors group-data-[layout=sheet]/filters:w-full',
    active && 'border-primary bg-primary/5',
    className,
  )
}

/** Viền sáng khi ô bên trong đang được gõ hay chọn. */
export const FILTER_FOCUS = 'focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50'
