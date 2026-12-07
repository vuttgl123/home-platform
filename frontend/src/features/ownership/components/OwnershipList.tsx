import type { ReactNode } from 'react'
import { Link } from 'react-router'

import type { CursorList } from '@/api'
import { PersonAvatar } from '@/components/common/PersonAvatar'
import { CursorListView } from '@/components/data/CursorListView'
import { DataTable, type Column } from '@/components/data/DataTable'
import { RowLink } from '@/components/data/RowLink'
import { ToneBadge } from '@/components/data/ToneBadge'
import { Progress } from '@/components/ui/progress'
import { PersonHoverCard } from '@/features/people'
import { formatDate } from '@/lib/format'

import { OWNERSHIP_STATUS_LABEL, OWNERSHIP_STATUS_TONE } from '../labels'
import type { Ownership } from '../types'
import { formatShare } from './ownershipForm'

/**
 * Bảng các dòng sở hữu. Cột đầu là người (tab Sở hữu của địa điểm) hoặc địa điểm (trang một người);
 * `showBoth` thêm cột địa điểm khi xem cả toà nhà; `showStatus` thêm cột trạng thái.
 *
 * @param label tên của bảng cho công cụ đọc màn hình
 * @param showTotal thêm dòng tổng tỷ lệ khi danh sách đã tải hết và có ít nhất một dòng ghi tỷ lệ
 */
export function OwnershipList({
  ws,
  label,
  list,
  show,
  showBoth = false,
  showStatus = false,
  showTotal = false,
  empty,
  actions,
}: {
  ws: string
  label: string
  list: CursorList<Ownership>
  show: 'place' | 'person'
  showBoth?: boolean
  showStatus?: boolean
  showTotal?: boolean
  empty: string
  actions?: (row: Ownership) => ReactNode
}) {
  const placeHref = (row: Ownership) => `/w/${ws}/places/${row.placeId}`
  const shares = list.items.filter((row) => row.sharePercent != null)
  const total = showTotal && !list.hasMore && shares.length > 0 ? shares.reduce((sum, row) => sum + row.sharePercent!, 0) : null

  const columns: Column<Ownership>[] = [
    {
      ...(show === 'place'
        ? { header: 'Địa điểm', cell: (row) => <RowLink to={placeHref(row)}>{row.placeName}</RowLink> }
        : {
            header: 'Người',
            cell: (row) => (
              <span className="inline-flex items-center gap-2">
                <PersonAvatar name={row.personFullName} size="sm" />
                <PersonHoverCard ws={ws} personId={row.personId} name={row.personFullName} />
              </span>
            ),
          }),
      phone: 'title',
      footer: total != null ? 'Tổng' : undefined,
    },
  ]
  if (showBoth) {
    columns.push({
      header: 'Chỗ',
      cell: (row) => (
        <Link to={placeHref(row)} className="hover:text-primary hover:underline">
          {row.placeName}
        </Link>
      ),
    })
  }
  columns.push(
    {
      header: 'Tỷ lệ',
      className: 'whitespace-nowrap tabular-nums',
      cell: (row) => formatShare(row.sharePercent),
      footer: total != null && (
        <span className="inline-flex items-center gap-3 tabular-nums">
          {formatShare(total)}
          {/* Tổng có thể dưới 100% (chưa ghi đủ chủ); thanh dừng ở 100. */}
          <Progress value={Math.min(total, 100)} aria-label="Tổng tỷ lệ sở hữu" className="w-24 [&_[data-slot=progress-track]]:h-1.5" />
        </span>
      ),
    },
    { header: 'Từ ngày', className: 'whitespace-nowrap tabular-nums', cell: (row) => formatDate(row.startDate) },
    { header: 'Tới ngày', className: 'whitespace-nowrap tabular-nums', cell: (row) => row.endDate && formatDate(row.endDate) },
  )
  if (showStatus) {
    columns.push({
      header: 'Trạng thái',
      phone: 'aside',
      cell: (row) => <ToneBadge tone={OWNERSHIP_STATUS_TONE[row.status]}>{OWNERSHIP_STATUS_LABEL[row.status]}</ToneBadge>,
    })
  }
  columns.push({ header: 'Giấy tờ', cell: (row) => row.documentNo })

  return (
    <CursorListView list={list} empty={empty}>
      {(rows) => <DataTable label={label} columns={columns} rows={rows} actions={actions} />}
    </CursorListView>
  )
}
