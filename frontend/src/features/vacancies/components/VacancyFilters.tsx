import { FilterBar } from '@/components/data/FilterBar'
import { FilterChips } from '@/components/data/FilterChips'
import { FilterDate } from '@/components/data/FilterDate'
import { usePlaceTypes } from '@/features/catalog'
import { BuildingFilter } from '@/features/places'

import type { VacancyFilter } from '../types'

/** Lọc nhanh theo loại (một nút mỗi loại đang dùng), theo toà (địa điểm cấp cao nhất) và theo khoảng cần chỗ. */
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
      activeCount={[filter.placeTypeId, filter.rootId, filter.from, filter.to].filter((value) => value != null).length}
      onClear={() => onChange({ placeTypeId: null, rootId: null, from: null, to: null })}
    >
      <FilterChips
        label="Loại"
        any="Mọi loại"
        options={types.map((type) => ({ value: type.id, label: type.name }))}
        value={filter.placeTypeId}
        onChange={(placeTypeId) => onChange({ ...filter, placeTypeId })}
      />
      <BuildingFilter ws={ws} value={filter.rootId} onChange={(rootId) => onChange({ ...filter, rootId })} />
      <FilterDate label="Từ ngày" value={filter.from} max={filter.to ?? undefined} onChange={(from) => onChange({ ...filter, from })} />
      <FilterDate label="Đến ngày" value={filter.to} min={filter.from ?? undefined} onChange={(to) => onChange({ ...filter, to })} />
    </FilterBar>
  )
}
