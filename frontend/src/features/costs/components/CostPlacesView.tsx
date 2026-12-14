import { ChevronRightIcon } from 'lucide-react'

import { DataTable, type Column } from '@/components/data/DataTable'
import { QueryListView } from '@/components/data/QueryListView'
import { RowLink } from '@/components/data/RowLink'
import { placeUrl } from '@/features/places'

import { useCostPlaces } from '../queries'
import type { CostAmounts, CostPlaces, CostScope } from '../types'
import { amountColumns } from './amountColumns'

/** Một dòng của bảng: một địa điểm bên trong, hoặc (không có `to`) các món đặt thẳng ở nơi đang xem. */
type Row = CostAmounts & { id: string; name: string; code?: string | null; type?: string | null; to?: string; deeper?: boolean }

/**
 * Chi phí của các địa điểm ngay bên trong nơi đang xem. Nơi còn chứa nơi khác thì bấm để đi sâu vào; nơi trong cùng
 * thì mở trang của nó.
 */
export function CostPlacesView({ ws, scope, insideUrl }: { ws: string; scope: CostScope; insideUrl: (placeId: string) => string }) {
  const { data, error, refetch } = useCostPlaces(ws, scope)
  const columns: Column<Row>[] = [
    {
      header: 'Địa điểm',
      phone: 'title',
      cell: (row) => (
        <>
          {row.to ? <RowLink to={row.to}>{row.name}</RowLink> : row.name}
          {row.code && <span className="ml-2 text-xs whitespace-nowrap text-muted-foreground tabular-nums">{row.code}</span>}
          {row.deeper && <ChevronRightIcon aria-hidden="true" className="ml-1 inline size-4 text-muted-foreground" />}
        </>
      ),
    },
    { header: 'Loại', cell: (row) => row.type },
    ...amountColumns<Row>(Number(data?.here?.operation ?? 0) > 0 || Boolean(data?.places.some((row) => Number(row.operation ?? 0) > 0))),
  ]
  return (
    <div className="flex flex-col gap-3">
      <p className="supporting-text">Khoản gắn với việc tính tại địa điểm xử lý. Các khoản khác tính theo nơi đang đặt món đồ.</p>
      <QueryListView query={{ data: data && toRows(ws, data, insideUrl), error, refetch }} empty="Không có khoản chi nào ở đây trong kỳ này.">
        {(rows) => <DataTable label="Chi phí theo địa điểm" columns={columns} rows={rows} />}
      </QueryListView>
    </div>
  )
}

function toRows(ws: string, { path, here, places }: CostPlaces, insideUrl: (placeId: string) => string): Row[] {
  const rows: Row[] = places.map(({ placeId, placeTypeName, hasChildren, ...row }) => ({
    ...row,
    id: placeId,
    type: placeTypeName,
    to: hasChildren ? insideUrl(placeId) : placeUrl(ws, placeId),
    deeper: hasChildren,
  }))
  return here ? [...rows, { ...here, id: 'here', name: `Đặt trực tiếp ở ${path.at(-1)?.name ?? 'đây'}` }] : rows
}
