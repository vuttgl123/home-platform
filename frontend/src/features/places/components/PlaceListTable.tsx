import type { CursorList } from '@/api'
import { CursorListView } from '@/components/data/CursorListView'
import { DataTable, type Column } from '@/components/data/DataTable'
import { RowLink } from '@/components/data/RowLink'
import { ToneBadge } from '@/components/data/ToneBadge'

import { PLACE_STATUS_LABEL, PLACE_STATUS_TONE } from '../labels'
import { placeUrl } from '../routes'
import type { PlaceRow } from '../types'

/** Bảng địa điểm (spec Đợt 11, S3): mã, tên, loại, nằm trong, sức chứa, đang ở, trạng thái. */
export function PlaceListTable({ ws, list, empty }: { ws: string; list: CursorList<PlaceRow>; empty: React.ReactNode }) {
  const columns: Column<PlaceRow>[] = [
    { header: 'Mã', className: 'whitespace-nowrap tabular-nums text-muted-foreground', cell: (place) => place.code },
    { header: 'Tên', phone: 'title', cell: (place) => <RowLink to={placeUrl(ws, place.id)}>{place.name}</RowLink> },
    { header: 'Loại', cell: (place) => place.placeTypeName },
    { header: 'Nằm trong', cell: (place) => place.ancestors.map((ancestor) => ancestor.name).join(' › ') },
    { header: 'Sức chứa', align: 'end', cell: (place) => place.capacity },
    { header: 'Đang ở', align: 'end', cell: (place) => place.occupantCount },
    {
      header: 'Trạng thái',
      phone: 'aside',
      cell: (place) => <ToneBadge tone={PLACE_STATUS_TONE[place.status]}>{PLACE_STATUS_LABEL[place.status]}</ToneBadge>,
    },
  ]
  return (
    <CursorListView list={list} empty={empty}>
      {(places) => <DataTable label="Địa điểm" columns={columns} rows={places} />}
    </CursorListView>
  )
}
