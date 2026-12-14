import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'

import { DialogForm } from '@/components/form/DialogForm'
import { FormDialog } from '@/components/form/FormDialog'
import { SelectField } from '@/components/form/SelectField'
import { TextareaField } from '@/components/form/TextareaField'
import { TextField } from '@/components/form/TextField'
import { useReload } from '@/components/form/useReload'
import { writeFailure } from '@/components/form/writeFailure'
import { toast } from '@/components/ui/toast'

import { HANDOVER_KIND_LABEL, OUTCOME_LABEL } from '../labels'
import { stayKeys, useCorrectHandover } from '../queries'
import type { Handover, HandoverCorrectionBody, HandoverLine, LineOutcome } from '../types'
import type { PickedPerson } from './handoverLines'
import { PersonSelect } from './PersonSelect'
import { reasonError } from './stayForm'

type LineEdit = { qty: string; condition: string; outcome: LineOutcome | null; note: string }
type LineCorrection = NonNullable<HandoverCorrectionBody['lines']>[number]

/**
 * Đính chính biên bản đã xác nhận (spec Đợt 13, H9): có lý do; sửa phần đầu và từng mục. Nội dung trước
 * đó vào nhật ký lượt. Ô để trống là giữ nguyên, nên chỉ gửi những gì đã đổi.
 */
export function CorrectHandoverDialog({
  ws,
  handover,
  open,
  onOpenChange,
}: {
  ws: string
  handover: Handover
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  return (
    <FormDialog open={open} onOpenChange={onOpenChange} title={`Đính chính ${HANDOVER_KIND_LABEL[handover.kind].toLowerCase()}`}>
      <CorrectForm ws={ws} handover={handover} onDone={() => onOpenChange(false)} />
    </FormDialog>
  )
}

const editOf = (line: HandoverLine): LineEdit => ({
  qty: String(line.qty),
  condition: line.condition ?? '',
  outcome: line.outcome ?? null,
  note: line.note ?? '',
})

/** Phần đã đổi của một mục; không đổi gì thì `null`. */
function lineChange(line: HandoverLine, edit: LineEdit): LineCorrection | null {
  const before = editOf(line)
  const change: LineCorrection = { id: line.id }
  if (edit.qty.trim() !== before.qty && /^\d+$/.test(edit.qty.trim())) change.qty = Number(edit.qty.trim())
  if (edit.condition.trim() !== before.condition && edit.condition.trim() !== '') change.condition = edit.condition.trim()
  if (edit.outcome !== before.outcome && edit.outcome != null) change.outcome = edit.outcome
  if (edit.note.trim() !== before.note && edit.note.trim() !== '') change.note = edit.note.trim()
  return Object.keys(change).length > 1 ? change : null
}

function CorrectForm({ ws, handover, onDone }: { ws: string; handover: Handover; onDone: () => void }) {
  const correct = useCorrectHandover(ws)
  const queryClient = useQueryClient()
  // Người khác vừa đính chính: đọc lại rồi đóng, để lần mở sau soạn trên nội dung mới, không đè lên nó.
  const reload = useReload(async () => {
    await queryClient.invalidateQueries({ queryKey: stayKeys.handovers(ws, handover.occupancyId) })
    onDone()
  })
  const checkOut = handover.kind === 'CHECK_OUT'
  const [reason, setReason] = useState('')
  const [handedOn, setHandedOn] = useState(handover.handedOn ?? '')
  const [handedTime, setHandedTime] = useState(handover.handedTime ?? '')
  const [staff, setStaff] = useState<PickedPerson | null>(handover.staffId ? { id: handover.staffId, fullName: handover.staffName ?? '' } : null)
  const [counterpart, setCounterpart] = useState(handover.counterpart ?? '')
  const [note, setNote] = useState(handover.note ?? '')
  const [dissent, setDissent] = useState(handover.dissent ?? '')
  const [edits, setEdits] = useState<Record<string, LineEdit>>(() => Object.fromEntries(handover.lines.map((line) => [line.id, editOf(line)])))
  const [error, setError] = useState<string | undefined>()
  const edit = (id: string, change: Partial<LineEdit>) => setEdits((current) => ({ ...current, [id]: { ...current[id], ...change } }))
  const changed = (value: string, before: string | null | undefined) => (value.trim() !== (before ?? '') && value.trim() !== '' ? value.trim() : undefined)

  function submit(event: React.FormEvent) {
    event.preventDefault()
    const problem = reasonError(reason)
    setError(problem)
    if (problem) return
    const lines = handover.lines.map((line) => lineChange(line, edits[line.id])).filter((change) => change != null)
    correct.mutate(
      {
        id: handover.id,
        body: {
          version: handover.version,
          reason: reason.trim(),
          handedOn: changed(handedOn, handover.handedOn),
          handedTime: checkOut ? changed(handedTime, handover.handedTime) : undefined,
          staffId: staff?.id !== handover.staffId ? staff?.id : undefined,
          counterpart: changed(counterpart, handover.counterpart),
          note: changed(note, handover.note),
          dissent: checkOut ? changed(dissent, handover.dissent) : undefined,
          lines: lines.length > 0 ? lines : undefined,
        },
      },
      {
        onSuccess: () => {
          toast.add({ title: 'Đã đính chính biên bản', type: 'success' })
          onDone()
        },
      },
    )
  }

  return (
    <DialogForm
      onSubmit={submit}
      onCancel={onDone}
      submitLabel="Đính chính"
      pending={correct.isPending}
      {...writeFailure(correct.error, reload)}
    >
      <p className="text-sm text-muted-foreground">Để trống ô nào là giữ nguyên ô đó. Nội dung trước khi đính chính được lưu vào nhật ký lượt.</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Ngày bàn giao" type="date" value={handedOn} onChange={(event) => setHandedOn(event.target.value)} />
        {checkOut && <TextField label="Giờ tiếp quản" type="time" value={handedTime} onChange={(event) => setHandedTime(event.target.value)} />}
        <PersonSelect ws={ws} label="Người phụ trách" value={staff} onChange={setStaff} required={handover.staffId != null} />
        <TextField label={checkOut ? 'Bên trả' : 'Bên nhận'} maxLength={150} value={counterpart} onChange={(event) => setCounterpart(event.target.value)} />
      </div>
      <TextareaField label="Ghi chú" rows={2} maxLength={1000} value={note} onChange={(event) => setNote(event.target.value)} />
      {checkOut && (
        <TextareaField label="Ý kiến bảo lưu" rows={2} maxLength={1000} value={dissent} onChange={(event) => setDissent(event.target.value)} />
      )}
      {handover.lines.map((line) => (
        <fieldset key={line.id} className="grid gap-3 rounded-lg border p-3 sm:grid-cols-2">
          <legend className="px-1 text-sm font-medium">{line.label}</legend>
          <TextField
            label="Số lượng"
            type="number"
            min={0}
            max={1_000_000}
            inputMode="numeric"
            value={edits[line.id].qty}
            onChange={(event) => edit(line.id, { qty: event.target.value })}
          />
          {checkOut && line.outcome && (
            <SelectField
              label="Kết quả"
              value={edits[line.id].outcome ?? line.outcome}
              onChange={(event) => edit(line.id, { outcome: event.target.value as LineOutcome })}
              options={(Object.keys(OUTCOME_LABEL) as LineOutcome[])
                .filter((outcome) => (line.baselineLineId != null ? outcome !== 'EXTRA' : true))
                .map((outcome) => ({ value: outcome, label: OUTCOME_LABEL[outcome] }))}
            />
          )}
          <TextField label="Tình trạng" maxLength={200} value={edits[line.id].condition} onChange={(event) => edit(line.id, { condition: event.target.value })} />
          <TextField label="Ghi chú mục" maxLength={500} value={edits[line.id].note} onChange={(event) => edit(line.id, { note: event.target.value })} />
        </fieldset>
      ))}
      <TextareaField label="Lý do" required rows={2} maxLength={500} value={reason} onChange={(event) => setReason(event.target.value)} error={error} />
    </DialogForm>
  )
}
