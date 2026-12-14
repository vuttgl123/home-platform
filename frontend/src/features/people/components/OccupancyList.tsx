import type { ReactNode } from 'react'
import { Link } from 'react-router'

import type { CursorList } from '@/api'
import { PersonAvatar } from '@/components/common/PersonAvatar'
import { CursorListView } from '@/components/data/CursorListView'
import { DataTable, type Column } from '@/components/data/DataTable'
import { RowLink } from '@/components/data/RowLink'
import { formatDate } from '@/lib/format'

import { RELATION_LABEL, stayPath } from '../labels'
import type { Occupancy } from '../types'
import { PersonHoverCard } from './PersonHoverCard'
import { StayStageBadge, StayWarnings } from './StayBadges'

/**
 * Bảng các dòng cư trú. Cột đầu là địa điểm (trang một người) hoặc người (tab Người ở của một
 * địa điểm); `showBoth` thêm cột địa điểm khi xem cả toà nhà.
 *
 * @param label tên của bảng cho công cụ đọc màn hình
 * @param actions các nút thao tác của một dòng
 */
export function OccupancyList({
  ws,
  label,
  list,
  show,
  showBoth = false,
  empty,
  actions,
}: {
  ws: string
  label: string
  list: CursorList<Occupancy>
  show: 'place' | 'person'
  showBoth?: boolean
  empty: string
  actions?: (row: Occupancy) => ReactNode
}) {
  const placeHref = (row: Occupancy) => `/w/${ws}/places/${row.placeId}`
  const columns: Column<Occupancy>[] = [
    show === 'place'
      ? { header: 'Địa điểm', phone: 'title', cell: (row) => <RowLink to={placeHref(row)}>{row.placeName}</RowLink> }
      : {
          header: 'Người',
          phone: 'title',
          cell: (row) => (
            <span className="inline-flex items-center gap-2">
              <PersonAvatar name={row.personFullName} size="sm" />
              <PersonHoverCard ws={ws} personId={row.personId} name={row.personFullName} />
            </span>
          ),
        },
    ...(showBoth
      ? [
          {
            header: 'Ở tại',
            cell: (row: Occupancy) => (
              <Link to={placeHref(row)} className="hover:text-primary hover:underline">
                {row.placeName}
              </Link>
            ),
          },
        ]
      : []),
    { header: 'Quan hệ', cell: (row) => RELATION_LABEL[row.relation] },
    { header: 'Từ ngày', className: 'whitespace-nowrap tabular-nums', cell: (row) => formatDate(row.startDate) },
    { header: 'Tới ngày', className: 'whitespace-nowrap tabular-nums', cell: (row) => row.endDate && formatDate(row.endDate) },
    {
      header: 'Trạng thái',
      phone: 'aside',
      // Nhãn giai đoạn mở trang lượt (spec Đợt 13, mục 5); cảnh báo đứng ngoài liên kết.
      cell: (row) => (
        <span className="inline-flex flex-wrap items-center gap-1">
          <Link to={stayPath(ws, row.id)} className="rounded-md outline-none hover:opacity-80 focus-visible:ring-2 focus-visible:ring-ring">
            <StayStageBadge row={row} />
          </Link>
          <StayWarnings warnings={row.warnings} />
        </span>
      ),
    },
  ]
  return (
    <CursorListView list={list} empty={empty}>
      {(rows) => <DataTable label={label} columns={columns} rows={rows} actions={actions} />}
    </CursorListView>
  )
}
