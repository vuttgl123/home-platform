import { Link } from 'react-router'

import { DataTable, type Column } from '@/components/data/DataTable'
import { QueryListView } from '@/components/data/QueryListView'
import { RowLink } from '@/components/data/RowLink'
import { ToneBadge } from '@/components/data/ToneBadge'
import { placeUrl } from '@/features/places'
import { formatNumber } from '@/lib/format'

import { useCostItems } from '../queries'
import type { CostItemRow, CostScope } from '../types'
import { amountColumns } from './amountColumns'

type Row = CostItemRow & { id: string }

/** Các món chi nhiều nhất. Món đã gỡ vẫn có mặt, kèm nhãn: tiền đã chi thì vẫn là đã chi. */
export function CostItemsView({ ws, scope }: { ws: string; scope: CostScope }) {
  const { data, error, refetch } = useCostItems(ws, scope)
  const columns: Column<Row>[] = [
    {
      header: 'Món đồ',
      phone: 'title',
      cell: (item) => (
        <>
          <RowLink to={`/w/${ws}/items/${item.id}`}>{item.name}</RowLink>
          {item.code && <span className="ml-2 text-xs whitespace-nowrap text-muted-foreground tabular-nums">{item.code}</span>}
          {item.removed && (
            <ToneBadge tone="neutral" className="ml-2">
              Đã gỡ
            </ToneBadge>
          )}
        </>
      ),
    },
    {
      header: 'Ở tại',
      cell: (item) => (
        <Link to={placeUrl(ws, item.placeId)} className="hover:text-primary hover:underline">
          {item.placeName}
        </Link>
      ),
    },
    ...amountColumns<Row>(),
  ]
  return (
    <QueryListView
      query={{ data: data?.items.map((item) => ({ ...item, id: item.itemId })), error, refetch }}
      empty="Không có khoản chi nào trong kỳ này."
    >
      {(rows) => (
        <div className="flex flex-col gap-3">
          <DataTable label="Chi phí theo món" columns={columns} rows={rows} />
          {data?.more && <p className="text-sm text-muted-foreground">{`Chỉ hiện ${formatNumber(rows.length)} món chi nhiều nhất.`}</p>}
        </div>
      )}
    </QueryListView>
  )
}
