import { ClipboardCheckIcon } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router'

import { ToneBadge } from '@/components/data/ToneBadge'
import { InfoCard } from '@/components/page/InfoCard'
import { Button } from '@/components/ui/button'
import { stayPath, useOccupanciesAtPlace } from '@/features/people'
import { formatDate } from '@/lib/format'
import { scrollAndFollow } from '@/lib/scroll'

import { usePlacePrep } from '../queries'
import type { PlacePrep } from '../types'
import { AddPrepDialog, ClearPrepDialog } from './PrepDialogs'

/** Số điều kiện đã xong còn hiện dưới các điều kiện mở, mới nhất trước. */
const RECENT_CLEARED = 3

/** Nút "Đánh dấu cần chuẩn bị" ở đầu trang địa điểm (spec Đợt 13, H10). */
export function PrepFlagButton({ ws, place }: { ws: string; place: { id: string; name: string } }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        <ClipboardCheckIcon aria-hidden="true" />
        Đánh dấu cần chuẩn bị
      </Button>
      <AddPrepDialog ws={ws} place={place} open={open} onOpenChange={setOpen} />
    </>
  )
}

export function PrepPanel({ ws, placeId, stayId, availability, templateAction, checklistRemaining = 0 }: {
  ws: string; placeId: string; stayId?: string; availability?: { label: string; detail: string }[]; templateAction?: ReactNode; checklistRemaining?: number
}) {
  const preps = usePlacePrep(ws, placeId, true)
  const upcoming = useOccupanciesAtPlace(ws, placeId, 'UPCOMING', { enabled: !stayId })
  const { hash } = useLocation()
  useEffect(() => {
    if (hash === '#ban-giao') return scrollAndFollow('ban-giao')
  }, [hash, placeId])
  const next = upcoming.items[0]
  const open = (preps.data ?? []).filter((prep) => prep.clearedOn == null)
  const cleared = (preps.data ?? [])
    .filter((prep) => prep.clearedOn != null)
    .sort((a, b) => (b.clearedAt ?? b.clearedOn ?? '').localeCompare(a.clearedAt ?? a.clearedOn ?? ''))
    .slice(0, RECENT_CLEARED)

  return (
    <div id="ban-giao" className="scroll-mt-16">
    <InfoCard
      title="Chuẩn bị chỗ"
      actions={preps.data ? (open.length > 0 ? <ToneBadge tone="warning">Cần chuẩn bị</ToneBadge>
        : checklistRemaining > 0 ? <ToneBadge tone="warning">Cần kiểm tra phòng</ToneBadge>
          : <ToneBadge tone="success">Sẵn sàng bàn giao</ToneBadge>) : undefined}
    >
      {availability && <dl className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,11rem),1fr))] gap-3 text-sm">
        {availability.map(({ label, detail }) => <div key={label} className="min-w-0">
          <dt className="text-muted-foreground">{label}</dt>
          <dd className="font-medium tabular-nums">{detail}</dd>
        </div>)}
      </dl>}
      {preps.isPending && <p role="status" className="text-sm text-muted-foreground">Đang kiểm tra điều kiện bàn giao…</p>}
      {preps.isError && <p className="text-sm text-muted-foreground">Chưa xác định được trạng thái bàn giao.{' '}
        <Button size="sm" variant="outline" onClick={() => void preps.refetch()}>Thử tải lại</Button></p>}
      {!stayId && upcoming.isLoaded && <p className="text-sm text-muted-foreground">{next ? <>
        Lượt sắp đến{' '}
        <Link className="font-medium text-primary hover:underline" to={stayPath(ws, next.id)}>{next.personFullName} · {formatDate(next.startDate)}</Link>
      </> : 'Chưa có lượt sắp đến.'}</p>}
      {stayId && <Link className="text-sm font-medium text-primary hover:underline" to={`/w/${ws}/places/${placeId}#ban-giao`}>Xem chuẩn bị tại địa điểm</Link>}
      {templateAction && <div>{templateAction}</div>}
      {open.length > 0 && (
        <ul className="flex flex-col divide-y">
          {open.map((prep) => (
            <OpenPrep key={prep.id} ws={ws} prep={prep} allowClear={!stayId} />
          ))}
        </ul>
      )}
      {cleared.length > 0 && (
        <div className="flex flex-col gap-1">
          <h3 className="text-xs font-medium text-muted-foreground">Đã xong gần đây</h3>
          <ul className="flex flex-col gap-1 text-sm text-muted-foreground">
            {cleared.map((prep) => (
              <li key={prep.id} className="flex flex-wrap gap-x-2">
                <span>{prep.reason}</span>
                <span className="tabular-nums">{`Xong ${formatDate(prep.clearedOn!)}`}</span>
                {prep.clearedByName && <span>{prep.clearedByName}</span>}
                {prep.clearNote && <span>{prep.clearNote}</span>}
              </li>
            ))}
          </ul>
        </div>
      )}
    </InfoCard>
    </div>
  )
}

export function PrepConditionSummary({ ws, prep }: { ws: string; prep: PlacePrep }) {
  return <span className="flex flex-col gap-0.5 text-sm">
    <span className="font-medium">{prep.reason}</span>
    <span className="flex flex-wrap gap-x-2 text-muted-foreground">
      <span>{prep.assigneeName ?? 'Chưa phân công'}</span>
      <span className="tabular-nums">{prep.dueOn ? `Hạn ${formatDate(prep.dueOn)}` : 'Chưa có hạn'}</span>
      <Link className="font-medium text-primary hover:underline" to={`/w/${ws}/work?source=PLACE_PREP:${prep.id}`}>Xem việc</Link>
    </span>
  </span>
}

function OpenPrep({ ws, prep, allowClear }: { ws: string; prep: PlacePrep; allowClear: boolean }) {
  const [open, setOpen] = useState(false)
  return (
    <li className="flex flex-wrap items-center justify-between gap-2 py-2 first:pt-0 last:pb-0">
      <PrepConditionSummary ws={ws} prep={prep} />
      {allowClear && <Button size="sm" variant="outline" aria-label={`Xác nhận xong ${prep.reason}`} onClick={() => setOpen(true)}>
        Xác nhận xong
      </Button>}
      {allowClear && <ClearPrepDialog ws={ws} prep={prep} open={open} onOpenChange={setOpen} />}
    </li>
  )
}
