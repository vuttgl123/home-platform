import { FilterSelect } from '@/components/data/FilterSelect'

import { useTopLevelPlaces } from '../queries'

/** Ô lọc "Toà" của mọi trang danh sách: các địa điểm cấp cao nhất; `null` là mọi toà. */
export function BuildingFilter({
  ws,
  value,
  onChange,
  disabled,
}: {
  ws: string
  value: string | null
  onChange: (placeId: string | null) => void
  disabled?: boolean
}) {
  const buildings = useTopLevelPlaces(ws).data ?? []
  return (
    <FilterSelect
      label="Toà"
      any="Mọi toà"
      options={buildings.map((building) => ({ value: building.id, label: building.name }))}
      value={value}
      onChange={onChange}
      disabled={disabled}
    />
  )
}
