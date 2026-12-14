import { useState } from 'react'

import { MetadataList } from '@/components/data/MetadataList'
import { RowList } from '@/components/data/RowList'
import { ToneBadge } from '@/components/data/ToneBadge'
import { DialogForm } from '@/components/form/DialogForm'
import { FormDialog } from '@/components/form/FormDialog'
import { Section } from '@/components/page/Section'
import { Button } from '@/components/ui/button'
import { formatDateTime } from '@/lib/format'

import { CONDITION, type InventoryView } from './api'
import { latest, type PendingObservation, type useObservationQueue } from './use-observation-queue'

export function ObservationQueue({ queue, view }: { queue: ReturnType<typeof useObservationQueue>; view: InventoryView }) {
  const [selected, setSelected] = useState<PendingObservation | null>(null)
  const [discarding, setDiscarding] = useState(false)
  if (!queue.pending.length && !queue.notice) return null
  const current = selected && latest(view, selected.body)
  const roomName = (placeId: string) => view.rooms.find((room) => room.placeId === placeId)?.name
  return <Section title="Hàng chờ kiểm kê" actions={queue.pending.some((entry) => !entry.problem) &&
    <Button variant="outline" disabled={!queue.online || queue.sending} onClick={() => void queue.sync()}>{queue.sending ? 'Đang đồng bộ…' : 'Đồng bộ ngay'}</Button>}>
    {!queue.online ? <p role="status" className="supporting-text">Mất kết nối. Quan sát được giữ trên thiết bị.</p>
      : queue.notice && <p role="status" className="supporting-text">{queue.notice}</p>}
    {queue.pending.length > 0 && <RowList>{queue.pending.map((entry) => <li key={entry.body.requestId} className="flex flex-wrap items-start justify-between gap-3 px-4 py-3">
      <div className="min-w-0 space-y-1">
        <h3 className="record-title">{entry.label}</h3>
        <MetadataList items={[roomName(entry.body.placeId), formatDateTime(entry.body.observedAt)]} />
        {entry.problem && <p className="record-note">{entry.problem}</p>}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <ToneBadge tone={entry.problem ? 'warning' : 'info'}>{entry.problem ? 'Cần kiểm tra' : 'Chờ đồng bộ'}</ToneBadge>
        {entry.problem && <Button variant="outline" size="sm" onClick={() => { setSelected(entry); setDiscarding(false) }}>Xem đối chiếu</Button>}
      </div>
    </li>)}</RowList>}
    {selected && <FormDialog open title={discarding ? 'Bỏ quan sát trong hàng chờ' : 'Đối chiếu trước khi gửi lại'} onOpenChange={(open) => !open && setSelected(null)}>
      <DialogForm onCancel={() => setSelected(null)} onSubmit={(event) => {
        event.preventDefault()
        if (discarding) queue.discard(selected.body.requestId)
        else queue.retry(selected.body.requestId, current?.id)
        setSelected(null)
      }} submitLabel={discarding ? 'Bỏ quan sát' : 'Xác nhận gửi lại'} destructive={discarding}
      disabled={!discarding && (!queue.online || queue.sending || view.inventory.status === 'CONFIRMED' || Boolean(selected.body.previousId && !current && !selected.body.itemId))}
      extra={!discarding && <Button variant="ghost" onClick={() => setDiscarding(true)}>Bỏ quan sát…</Button>}>
        <h3 className="record-title">{selected.label}</h3>
        {discarding ? <p className="record-note">Quan sát này sẽ được gỡ khỏi hàng chờ trên thiết bị.</p> : <>
          <p className="record-note">Bản trên thiết bị · {CONDITION[selected.body.condition]}{selected.body.quantity == null ? '' : ` · SL ${selected.body.quantity}`}</p>
          {selected.body.note && <p className="record-note">{selected.body.note}</p>}
          <p className="record-note">{current ? `Bản trên máy chủ · ${CONDITION[current.conditionState]} · ${formatDateTime(current.observedAt)}` : 'Chưa có quan sát hiện hành trên máy chủ.'}</p>
          {current?.note && <p className="record-note">{current.note}</p>}
        </>}
      </DialogForm>
    </FormDialog>}
  </Section>
}
