import { ClipboardCheckIcon } from 'lucide-react'
import { useState } from 'react'

import { ToneBadge } from '@/components/data/ToneBadge'
import { InfoCard } from '@/components/page/InfoCard'
import { Button } from '@/components/ui/button'
import { formatDate } from '@/lib/format'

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

/**
 * Khung "Chuẩn bị chỗ" của trang địa điểm (H10): còn điều kiện mở là **Cần chuẩn bị**, mỗi điều kiện xác
 * nhận xong riêng; hết điều kiện mở là **Sẵn sàng**, kèm vài điều kiện vừa xong. Chỗ chưa từng cần chuẩn
 * bị thì không có khung.
 */
export function PrepPanel({ ws, placeId }: { ws: string; placeId: string }) {
  const preps = usePlacePrep(ws, placeId, true)
  if (!preps.data || preps.data.length === 0) return null
  const open = preps.data.filter((prep) => prep.clearedOn == null)
  const cleared = preps.data
    .filter((prep) => prep.clearedOn != null)
    .sort((a, b) => (b.clearedAt ?? b.clearedOn ?? '').localeCompare(a.clearedAt ?? a.clearedOn ?? ''))
    .slice(0, RECENT_CLEARED)

  return (
    <InfoCard
      title="Chuẩn bị chỗ"
      actions={open.length > 0 ? <ToneBadge tone="warning">Cần chuẩn bị</ToneBadge> : <ToneBadge tone="success">Sẵn sàng</ToneBadge>}
    >
      {open.length > 0 && (
        <ul className="flex flex-col divide-y">
          {open.map((prep) => (
            <OpenPrep key={prep.id} ws={ws} prep={prep} />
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
  )
}

function OpenPrep({ ws, prep }: { ws: string; prep: PlacePrep }) {
  const [open, setOpen] = useState(false)
  return (
    <li className="flex flex-wrap items-center justify-between gap-2 py-2 first:pt-0 last:pb-0">
      <span className="flex flex-col gap-0.5 text-sm">
        <span className="font-medium">{prep.reason}</span>
        <span className="flex flex-wrap gap-x-2 text-muted-foreground">
          {prep.dueOn && <span className="tabular-nums">{`Hạn ${formatDate(prep.dueOn)}`}</span>}
          {prep.assigneeName && <span>{prep.assigneeName}</span>}
        </span>
      </span>
      <Button size="sm" variant="outline" aria-label={`Xác nhận xong ${prep.reason}`} onClick={() => setOpen(true)}>
        Xác nhận xong
      </Button>
      <ClearPrepDialog ws={ws} prep={prep} open={open} onOpenChange={setOpen} />
    </li>
  )
}
