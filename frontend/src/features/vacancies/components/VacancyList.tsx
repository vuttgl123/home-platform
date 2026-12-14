import type { CursorList } from '@/api'
import { Link } from 'react-router'
import { CursorListView } from '@/components/data/CursorListView'
import { DataTable, type Column } from '@/components/data/DataTable'
import { RowLink } from '@/components/data/RowLink'
import { ToneBadge } from '@/components/data/ToneBadge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { placeUrl } from '@/features/places'
import { formatNumber } from '@/lib/format'

import type { Vacancy } from '../types'

/** Bảng chỗ trống; mỗi dòng có nút "Xếp người" mở form thêm người ở tại đúng chỗ đó. */
export function VacancyList({
  ws,
  list,
  onSeat,
}: {
  ws: string
  list: CursorList<Vacancy>
  onSeat: (vacancy: Vacancy) => void
}) {
  const columns: Column<Vacancy>[] = [
    {
      header: 'Tên',
      phone: 'title',
      cell: (vacancy) => (
        <>
          <RowLink to={placeUrl(ws, vacancy.id)}>{vacancy.name}</RowLink>
          {vacancy.code && <span className="ml-2 text-xs whitespace-nowrap text-muted-foreground tabular-nums">{vacancy.code}</span>}
          {vacancy.needsPrep != null && (
            <Link className="ml-2 inline-flex min-h-8 items-center hover:underline" to={`${placeUrl(ws, vacancy.id)}#ban-giao`}>
              <ToneBadge tone={vacancy.needsPrep ? 'warning' : 'success'}>{vacancy.needsPrep ? 'Cần chuẩn bị' : 'Sẵn sàng bàn giao'}</ToneBadge>
            </Link>
          )}
        </>
      ),
    },
    { header: 'Nằm trong', cell: (vacancy) => vacancy.ancestors.map((ancestor) => ancestor.name).join(' › ') },
    { header: 'Loại', cell: (vacancy) => vacancy.placeTypeName },
    { header: 'Đang ở', cell: (vacancy) => <Occupants vacancy={vacancy} /> },
    {
      header: 'Có thể xếp',
      className: 'whitespace-nowrap',
      cell: (vacancy) =>
        vacancy.free == null ? (
          <span className="text-muted-foreground">Chưa đặt sức chứa</span>
        ) : (
          <span className="tabular-nums">{`còn ${formatNumber(vacancy.free)} chỗ`}</span>
        ),
    },
  ]
  return (
    <CursorListView list={list} empty="Không còn chỗ trống nào khớp bộ lọc">
      {(vacancies) => (
        <DataTable
          label="Chỗ trống"
          columns={columns}
          rows={vacancies}
          actions={(vacancy) => (
            <Button size="sm" variant="outline" aria-label={`Xếp người vào ${vacancy.name}`} onClick={() => onSeat(vacancy)}>
              Xếp người
            </Button>
          )}
        />
      )}
    </CursorListView>
  )
}

/** Số đang ở hôm nay: thanh đang ở/sức chứa kèm chữ; chưa đặt sức chứa thì chỉ có số người. */
function Occupants({ vacancy }: { vacancy: Vacancy }) {
  if (vacancy.capacity == null) {
    return <span className="tabular-nums">{`${formatNumber(vacancy.occupantCount)} người`}</span>
  }
  const percent = vacancy.capacity === 0 ? 100 : Math.round((vacancy.occupantCount / vacancy.capacity) * 100)
  return (
    <span className="flex items-center gap-3 max-sm:inline-flex">
      <Progress value={percent} aria-label={`Đã ở ${percent}%`} className="w-24 [&_[data-slot=progress-track]]:h-1.5" />
      <span className="tabular-nums">{`${formatNumber(vacancy.occupantCount)}/${formatNumber(vacancy.capacity)} người`}</span>
    </span>
  )
}
