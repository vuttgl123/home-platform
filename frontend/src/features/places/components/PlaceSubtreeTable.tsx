import { CursorListView } from '@/components/data/CursorListView'
import { DataTable, type Column } from '@/components/data/DataTable'
import { RowLink } from '@/components/data/RowLink'
import { ToneBadge } from '@/components/data/ToneBadge'
import { usePlaceTypes } from '@/features/catalog'

import { PLACE_STATUS_LABEL, PLACE_STATUS_TONE } from '../labels'
import { useSubtree } from '../queries'
import { placeUrl } from '../routes'
import type { PlaceDetail, PlaceSummary } from '../types'

/** Bảng mọi chỗ bên trong một địa điểm, theo thứ tự cây (cha trước con), tên thụt theo cấp. */
export function PlaceSubtreeTable({ ws, place }: { ws: string; place: PlaceDetail }) {
  const subtree = useSubtree(ws, place.id, true)
  const types = usePlaceTypes(ws).data ?? []
  const columns: Column<PlaceSummary>[] = [
    {
      header: 'Tên',
      phone: 'title',
      cell: (row) => (
        <span className="inline-block" style={{ paddingLeft: `${Math.max(0, row.depth - place.depth - 1)}rem` }}>
          <RowLink to={placeUrl(ws, row.id)}>{row.name}</RowLink>
        </span>
      ),
    },
    { header: 'Loại', cell: (row) => types.find((type) => type.id === row.placeTypeId)?.name },
    { header: 'Mã', className: 'tabular-nums text-muted-foreground', cell: (row) => row.code },
    {
      header: 'Trạng thái',
      phone: 'aside',
      cell: (row) => <ToneBadge tone={PLACE_STATUS_TONE[row.status]}>{PLACE_STATUS_LABEL[row.status]}</ToneBadge>,
    },
  ]
  return (
    <CursorListView list={subtree} empty="Chưa có chỗ nào bên trong.">
      {(rows) => <DataTable label="Cả bên trong" columns={columns} rows={rows} />}
    </CursorListView>
  )
}
