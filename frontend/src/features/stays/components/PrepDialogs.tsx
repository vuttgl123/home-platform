import { useState } from 'react'

import { DialogForm } from '@/components/form/DialogForm'
import { FormDialog } from '@/components/form/FormDialog'
import { TextareaField } from '@/components/form/TextareaField'
import { TextField } from '@/components/form/TextField'
import { toast } from '@/components/ui/toast'
import { todayInBusinessZone } from '@/lib/dates'

import { useAddPrep, useClearPrep } from '../queries'
import type { PlacePrep } from '../types'
import type { PickedPerson } from './handoverLines'
import { PersonSelect } from './PersonSelect'
import { optional, requiredDate } from './stayForm'

type OpenProps = { open: boolean; onOpenChange: (open: boolean) => void }

/** Thêm một điều kiện "Cần chuẩn bị" cho địa điểm (H10): việc cần làm, hạn và người xử lý (tùy chọn). */
export function AddPrepDialog({ ws, place, open, onOpenChange }: OpenProps & { ws: string; place: { id: string; name: string } }) {
  return (
    <FormDialog open={open} onOpenChange={onOpenChange} size="sm" title="Đánh dấu cần chuẩn bị" description={place.name}>
      <AddPrepForm ws={ws} placeId={place.id} onDone={() => onOpenChange(false)} />
    </FormDialog>
  )
}

function AddPrepForm({ ws, placeId, onDone }: { ws: string; placeId: string; onDone: () => void }) {
  const add = useAddPrep(ws)
  const [reason, setReason] = useState('')
  const [dueOn, setDueOn] = useState('')
  const [assignee, setAssignee] = useState<PickedPerson | null>(null)
  const [error, setError] = useState<string | undefined>()

  function submit(event: React.FormEvent) {
    event.preventDefault()
    const problem = reason.trim() === '' ? 'Nhập việc cần chuẩn bị' : undefined
    setError(problem)
    if (problem) return
    add.mutate(
      { placeId, body: { reason: reason.trim(), dueOn: optional(dueOn), assigneeId: assignee?.id } },
      {
        onSuccess: () => {
          toast.add({ title: 'Đã đánh dấu cần chuẩn bị', type: 'success' })
          onDone()
        },
      },
    )
  }

  return (
    <DialogForm onSubmit={submit} onCancel={onDone} submitLabel="Thêm" pending={add.isPending} errors={add.error ? [add.error.detail] : []}>
      <p className="text-sm text-muted-foreground">Chỗ này chưa nhận người mới cho tới khi xác nhận xong mọi điều kiện.</p>
      <TextField
        label="Việc cần chuẩn bị"
        required
        maxLength={500}
        value={reason}
        onChange={(event) => setReason(event.target.value)}
        error={error}
      />
      <TextField label="Hạn" type="date" value={dueOn} onChange={(event) => setDueOn(event.target.value)} />
      <PersonSelect ws={ws} label="Người xử lý" value={assignee} onChange={setAssignee} />
    </DialogForm>
  )
}

/** Xác nhận xong một điều kiện (H10): ngày xong, ghi chú, người xác nhận. Hết điều kiện mở thì chỗ sẵn sàng. */
export function ClearPrepDialog({ ws, prep, open, onOpenChange }: OpenProps & { ws: string; prep: PlacePrep }) {
  return (
    <FormDialog open={open} onOpenChange={onOpenChange} size="sm" title="Xác nhận xong" description={prep.reason}>
      <ClearPrepForm ws={ws} prep={prep} onDone={() => onOpenChange(false)} />
    </FormDialog>
  )
}

function ClearPrepForm({ ws, prep, onDone }: { ws: string; prep: PlacePrep; onDone: () => void }) {
  const clear = useClearPrep(ws)
  const today = todayInBusinessZone()
  const [clearedOn, setClearedOn] = useState(today)
  const [note, setNote] = useState('')
  const [clearedBy, setClearedBy] = useState<PickedPerson | null>(null)
  const [error, setError] = useState<string | undefined>()

  function submit(event: React.FormEvent) {
    event.preventDefault()
    const problem = requiredDate(clearedOn, 'ngày xong') ?? (clearedOn > today ? 'Không được sau hôm nay' : undefined)
    setError(problem)
    if (problem) return
    clear.mutate(
      { id: prep.id, body: { version: prep.version, clearedOn, note: optional(note), clearedById: clearedBy?.id } },
      {
        onSuccess: () => {
          toast.add({ title: 'Đã xác nhận xong', type: 'success' })
          onDone()
        },
      },
    )
  }

  return (
    <DialogForm onSubmit={submit} onCancel={onDone} submitLabel="Xác nhận xong" pending={clear.isPending} errors={clear.error ? [clear.error.detail] : []}>
      <TextField label="Ngày xong" type="date" required value={clearedOn} onChange={(event) => setClearedOn(event.target.value)} error={error} />
      <TextareaField label="Ghi chú" rows={2} maxLength={500} value={note} onChange={(event) => setNote(event.target.value)} />
      <PersonSelect ws={ws} label="Người xác nhận" value={clearedBy} onChange={setClearedBy} />
    </DialogForm>
  )
}
