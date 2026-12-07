import { FilterBar } from '@/components/data/FilterBar'
import { FilterCheck } from '@/components/data/FilterCheck'
import { FilterSelect } from '@/components/data/FilterSelect'
import { AttributeFilters, usePlaceTypes, type FieldDef } from '@/features/catalog'

import { PLACE_STATUS_LABEL } from '../labels'
import type { PlaceFilter, PlaceStatus } from '../types'
import { BuildingFilter } from './BuildingFilter'

const STATUSES: PlaceStatus[] = ['ACTIVE', 'INACTIVE']

/** Bộ lọc của bảng địa điểm: chữ, loại, trạng thái, toà, còn chỗ, rồi các điều kiện theo mục tuỳ biến. */
export function PlaceFilters({
  ws,
  filter,
  defs,
  onChange,
}: {
  ws: string
  filter: PlaceFilter
  /** Mục chọn được (`filterableDefs` theo loại đã chọn). */
  defs: FieldDef[]
  onChange: (next: PlaceFilter) => void
}) {
  const types = (usePlaceTypes(ws).data ?? [])
    .filter((type) => type.status === 'ACTIVE')
    .sort((a, b) => a.sortOrder - b.sortOrder)
  const chosen = [filter.placeTypeId, filter.status, filter.rootId].filter((value) => value != null).length
  return (
    <FilterBar
      search={{ label: 'Tìm địa điểm', placeholder: 'Tên, mã, mô tả…', value: filter.q, onChange: (q) => onChange({ ...filter, q }) }}
      activeCount={chosen + (filter.hasRoom ? 1 : 0) + filter.conditions.length}
      onClear={() => onChange({ q: filter.q, placeTypeId: null, status: null, rootId: null, hasRoom: false, conditions: [] })}
    >
      <FilterSelect
        label="Loại"
        any="Mọi loại"
        options={types.map((type) => ({ value: type.id, label: type.name }))}
        value={filter.placeTypeId}
        onChange={(placeTypeId) => onChange({ ...filter, placeTypeId })}
      />
      <FilterSelect
        label="Trạng thái"
        any="Mọi trạng thái"
        options={STATUSES.map((status) => ({ value: status, label: PLACE_STATUS_LABEL[status] }))}
        value={filter.status}
        onChange={(status) => onChange({ ...filter, status })}
      />
      <BuildingFilter ws={ws} value={filter.rootId} onChange={(rootId) => onChange({ ...filter, rootId })} />
      <FilterCheck label="Còn chỗ" checked={filter.hasRoom} onChange={(hasRoom) => onChange({ ...filter, hasRoom })} />
      <AttributeFilters defs={defs} value={filter.conditions} onChange={(conditions) => onChange({ ...filter, conditions })} />
    </FilterBar>
  )
}
