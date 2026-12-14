import { useState } from 'react'

import { DialogForm } from '@/components/form/DialogForm'
import { FormDialog } from '@/components/form/FormDialog'
import { TextareaField } from '@/components/form/TextareaField'
import { TextField } from '@/components/form/TextField'
import { toast } from '@/components/ui/toast'
import { todayInBusinessZone } from '@/lib/dates'

import { useFollowUpLine, useResolveLine } from '../queries'
import type { HandoverLine } from '../types'
import type { PickedPerson } from './handoverLines'
import { PersonSelect } from './PersonSelect'
import { optional, requiredDate } from './stayForm'

type LineDialogProps = { ws: string; line: HandoverLine; open: boolean; onOpenChange: (open: boolean) => void }

/** Phân công một chênh lệch đang mở (H10): người xử lý, hạn, ghi chú; biên bản gốc không đổi. */
export function FollowUpDialog({ ws, line, open, onOpenChange }: LineDialogProps) {
  return (
    <FormDialog open={open} onOpenChange={onOpenChange} size="sm" title="Theo dõi chênh lệch" description={line.label}>
      <FollowUpForm ws={ws} line={line} onDone={() => onOpenChange(false)} />
    </FormDialog>
  )
}

function FollowUpForm({ ws, line, onDone }: { ws: string; line: HandoverLine; onDone: () => void }) {
  const followUp = useFollowUpLine(ws)
  const [assignee, setAssignee] = useState<PickedPerson | null>(
    line.assigneeId ? { id: line.assigneeId, fullName: line.assigneeName ?? '' } : null,
  )
  const [dueOn, setDueOn] = useState(line.dueOn ?? '')
  const [note, setNote] = useState(line.followNote ?? '')

  function submit(event: React.FormEvent) {
    event.preventDefault()
    followUp.mutate(
      { id: line.id, body: { version: line.version, assigneeId: assignee?.id, dueOn: optional(dueOn), note: optional(note) } },
      {
        onSuccess: () => {
          toast.add({ title: 'Đã lưu theo dõi', type: 'success' })
          onDone()
        },
      },
    )
  }

  return (
    <DialogForm
      onSubmit={submit}
      onCancel={onDone}
      submitLabel="Lưu"
      pending={followUp.isPending}
      errors={followUp.error ? [followUp.error.detail] : []}
    >
      <PersonSelect ws={ws} label="Người xử lý" value={assignee} onChange={setAssignee} />
      <TextField label="Hạn xử lý" type="date" value={dueOn} onChange={(event) => setDueOn(event.target.value)} />
      <TextareaField label="Ghi chú theo dõi" rows={2} maxLength={500} value={note} onChange={(event) => setNote(event.target.value)} />
    </DialogForm>
  )
}

/** Đóng một chênh lệch (H10): ngày xử lý, kết quả, người xác nhận. Biên bản gốc giữ nguyên. */
export function ResolveLineDialog({ ws, line, open, onOpenChange }: LineDialogProps) {
  return (
    <FormDialog open={open} onOpenChange={onOpenChange} size="sm" title="Đã xử lý" description={line.label}>
      <ResolveForm ws={ws} line={line} onDone={() => onOpenChange(false)} />
    </FormDialog>
  )
}

function ResolveForm({ ws, line, onDone }: { ws: string; line: HandoverLine; onDone: () => void }) {
  const resolve = useResolveLine(ws)
  const today = todayInBusinessZone()
  const [resolvedOn, setResolvedOn] = useState(today)
  const [resolution, setResolution] = useState('')
  const [resolvedBy, setResolvedBy] = useState<PickedPerson | null>(null)
  const [errors, setErrors] = useState<{ resolvedOn?: string; resolution?: string }>({})

  function submit(event: React.FormEvent) {
    event.preventDefault()
    const found = {
      resolvedOn: requiredDate(resolvedOn, 'ngày xử lý') ?? (resolvedOn > today ? 'Không được sau hôm nay' : undefined),
      resolution: resolution.trim() === '' ? 'Ghi kết quả xử lý' : undefined,
    }
    setErrors(found)
    if (found.resolvedOn || found.resolution) return
    resolve.mutate(
      { id: line.id, body: { version: line.version, resolvedOn, resolution: resolution.trim(), resolvedById: resolvedBy?.id } },
      {
        onSuccess: () => {
          toast.add({ title: 'Đã đóng chênh lệch', type: 'success' })
          onDone()
        },
      },
    )
  }

  return (
    <DialogForm onSubmit={submit} onCancel={onDone} submitLabel="Lưu" pending={resolve.isPending} errors={resolve.error ? [resolve.error.detail] : []}>
      <TextField
        label="Ngày xử lý"
        type="date"
        required
        value={resolvedOn}
        onChange={(event) => setResolvedOn(event.target.value)}
        error={errors.resolvedOn}
      />
      <TextareaField
        label="Kết quả xử lý"
        required
        rows={2}
        maxLength={500}
        value={resolution}
        onChange={(event) => setResolution(event.target.value)}
        error={errors.resolution}
      />
      <PersonSelect ws={ws} label="Người xác nhận" value={resolvedBy} onChange={setResolvedBy} />
    </DialogForm>
  )
}
