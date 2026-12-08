import { FilterSelect } from '@/components/data/FilterSelect'

import { useItemCategories } from '../queries'

/** Ô lọc "Nhóm" của đồ đạc; `null` là mọi nhóm. Nhóm đã lưu trữ vẫn chọn được vì món cũ còn thuộc nó. */
export function CategoryFilter({ ws, value, onChange }: { ws: string; value: string | null; onChange: (categoryId: string | null) => void }) {
  const categories = useItemCategories(ws).data ?? []
  return (
    <FilterSelect
      label="Nhóm"
      any="Mọi nhóm"
      options={categories.map((category) => ({
        value: category.id,
        label: category.status === 'ARCHIVED' ? `${category.name} (đã lưu trữ)` : category.name,
      }))}
      value={value}
      onChange={onChange}
    />
  )
}
