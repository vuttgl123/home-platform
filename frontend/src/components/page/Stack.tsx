import type { ReactNode } from 'react'

/** Các phần của một trang hay một tab, xếp dọc và cách đều nhau. */
export function Stack({ children }: { children: ReactNode }) {
  return <div className="flex flex-col gap-5">{children}</div>
}
