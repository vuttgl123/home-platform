import type { CursorList } from '@/api'
import { CursorListView } from '@/components/data/CursorListView'
import { DataTable, type Column } from '@/components/data/DataTable'
import { RowLink } from '@/components/data/RowLink'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { capacityText, placeUrl } from '@/features/places'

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
        </>
      ),
    },
    { header: 'Nằm trong', cell: (vacancy) => vacancy.ancestors.map((ancestor) => ancestor.name).join(' › ') },
    { header: 'Loại', cell: (vacancy) => vacancy.placeTypeName },
    { header: 'Sức chứa', cell: (vacancy) => <Room vacancy={vacancy} /> },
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

/** Còn mấy chỗ: thanh đang ở/sức chứa kèm chữ; chưa đặt sức chứa thì chỉ ghi là đang trống. */
function Room({ vacancy }: { vacancy: Vacancy }) {
  if (vacancy.capacity == null) {
    return <span className="text-muted-foreground">Trống, chưa đặt sức chứa</span>
  }
  const percent = vacancy.capacity === 0 ? 100 : Math.round((vacancy.occupantCount / vacancy.capacity) * 100)
  return (
    <span className="flex items-center gap-3 max-sm:inline-flex">
      <Progress value={percent} aria-label={`Đã ở ${percent}%`} className="w-24 [&_[data-slot=progress-track]]:h-1.5" />
      <span className="tabular-nums">{capacityText(vacancy.capacity, vacancy.occupantCount)}</span>
    </span>
  )
}
