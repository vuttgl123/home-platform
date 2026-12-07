import { Link } from 'react-router'

import type { CursorList } from '@/api'
import { CursorListView } from '@/components/data/CursorListView'
import { DataTable, type Column } from '@/components/data/DataTable'
import { RowLink } from '@/components/data/RowLink'
import { ToneBadge } from '@/components/data/ToneBadge'
import { formatDate } from '@/lib/format'

import { ITEM_STATUS_LABEL, ITEM_STATUS_TONE } from '../labels'
import type { ItemSummary } from '../types'

/**
 * Bảng đồ đạc. `showPlace` thêm cột địa điểm (khi xem cả toà nhà); `removed` thay cột trạng thái
 * bằng ngày gỡ.
 */
export function ItemList({
  ws,
  list,
  empty,
  showPlace = false,
  removed = false,
}: {
  ws: string
  list: CursorList<ItemSummary>
  empty: React.ReactNode
  showPlace?: boolean
  removed?: boolean
}) {
  const columns: Column<ItemSummary>[] = [
    {
      header: 'Tên',
      phone: 'title',
      cell: (item) => (
        <>
          <RowLink to={`/w/${ws}/items/${item.id}`}>{item.name}</RowLink>
          {item.code && <span className="ml-2 text-xs whitespace-nowrap text-muted-foreground tabular-nums">{item.code}</span>}
          {item.ownerName && <span className="block text-xs text-muted-foreground">{`của ${item.ownerName}`}</span>}
        </>
      ),
    },
    ...(showPlace ? [placeColumn(ws)] : []),
    { header: 'Nhóm', cell: (item) => item.categoryName },
    {
      header: 'Số lượng',
      className: 'whitespace-nowrap',
      cell: (item) => [item.quantity, item.unit].filter((part) => part != null).join(' '),
    },
    removed
      ? { header: 'Ngày gỡ', phone: 'aside', className: 'whitespace-nowrap', cell: (item) => item.removedAt && formatDate(item.removedAt) }
      : {
          header: 'Trạng thái',
          phone: 'aside',
          cell: (item) => <ToneBadge tone={ITEM_STATUS_TONE[item.status]}>{ITEM_STATUS_LABEL[item.status]}</ToneBadge>,
        },
  ]
  return (
    <CursorListView list={list} empty={empty}>
      {(items) => <DataTable label={removed ? 'Đồ đã gỡ' : 'Đồ đạc'} columns={columns} rows={items} />}
    </CursorListView>
  )
}

function placeColumn(ws: string): Column<ItemSummary> {
  return {
    header: 'Ở tại',
    cell: (item) => (
      <Link to={`/w/${ws}/places/${item.placeId}`} className="hover:text-primary hover:underline">
        {item.placeName}
      </Link>
    ),
  }
}
