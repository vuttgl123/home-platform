import { FilterBar } from '@/components/data/FilterBar'
import { FilterChips } from '@/components/data/FilterChips'
import { usePlaceTypes } from '@/features/catalog'
import { BuildingFilter } from '@/features/places'

import type { VacancyFilter } from '../types'

/** Lọc nhanh theo loại (một nút mỗi loại đang dùng) và theo toà (địa điểm cấp cao nhất). */
export function VacancyFilters({
  ws,
  filter,
  onChange,
}: {
  ws: string
  filter: VacancyFilter
  onChange: (next: VacancyFilter) => void
}) {
  const types = (usePlaceTypes(ws).data ?? [])
    .filter((type) => type.status === 'ACTIVE')
    .sort((a, b) => a.sortOrder - b.sortOrder)
  return (
    <FilterBar
      activeCount={(filter.placeTypeId ? 1 : 0) + (filter.rootId ? 1 : 0)}
      onClear={() => onChange({ placeTypeId: null, rootId: null })}
    >
      <FilterChips
        label="Loại"
        any="Mọi loại"
        options={types.map((type) => ({ value: type.id, label: type.name }))}
        value={filter.placeTypeId}
        onChange={(placeTypeId) => onChange({ ...filter, placeTypeId })}
      />
      <BuildingFilter ws={ws} value={filter.rootId} onChange={(rootId) => onChange({ ...filter, rootId })} />
    </FilterBar>
  )
}
