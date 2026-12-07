import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'

import type { Option } from './FilterSelect'

const ALL = 'all'
/** Nút đang chọn tô màu chính: kiểu mặc định (nền xám nhạt) khó thấy đang lọc theo gì. */
const PRESSED =
  'bg-card aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground aria-pressed:hover:bg-primary/90'

/**
 * Lọc nhanh bằng một chạm: mọi lựa chọn hiện sẵn, chọn một. Hợp khi có ít lựa chọn (dưới khoảng
 * mười) và đó là cách lọc chính của trang; không thì dùng `FilterSelect`.
 *
 * @param any chữ của nút đầu, nghĩa là không lọc (`null`)
 * @param counts số đứng sau mỗi lựa chọn; `total` cho nút đầu
 */
export function FilterChips<V extends string>({
  label,
  any,
  options,
  value,
  onChange,
  counts,
}: {
  label: string
  any: string
  options: Option<V>[]
  value: V | null
  onChange: (value: V | null) => void
  counts?: { total: number; of: Record<V, number> }
}) {
  return (
    <ToggleGroup
      aria-label={label}
      variant="outline"
      className="flex-wrap"
      value={[value ?? ALL]}
      onValueChange={(values: string[]) => {
        const picked = values.at(-1)
        onChange(picked && picked !== ALL ? (picked as V) : null)
      }}
    >
      <ToggleGroupItem value={ALL} className={PRESSED}>
        {any}
        {counts && <span className="tabular-nums opacity-70">{counts.total}</span>}
      </ToggleGroupItem>
      {options.map((option) => (
        <ToggleGroupItem key={option.value} value={option.value} className={PRESSED}>
          {option.label}
          {counts && <span className="tabular-nums opacity-70">{counts.of[option.value]}</span>}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}
