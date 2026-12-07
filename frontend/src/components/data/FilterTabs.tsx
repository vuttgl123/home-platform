import type { ReactNode } from 'react'

import { LineTabsList } from '@/components/page/UrlTabs'
import { Tabs } from '@/components/ui/tabs'

/**
 * Dải tab chọn phần nào của một danh sách được hiện ("Địa điểm | Người | Đồ đạc"); danh sách nằm ngay
 * dưới. Tab của một trang bản ghi, mỗi tab một nội dung riêng, thì dùng `UrlTabs`.
 */
export function FilterTabs<V extends string>({
  label,
  tabs,
  value,
  onChange,
}: {
  label: string
  tabs: { value: V; label: ReactNode }[]
  value: V
  onChange: (value: V) => void
}) {
  return (
    <Tabs value={value} onValueChange={(next) => onChange(next as V)}>
      <LineTabsList label={label} tabs={tabs} />
    </Tabs>
  )
}
