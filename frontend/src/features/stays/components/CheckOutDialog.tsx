import { InfoIcon } from 'lucide-react'
import { useState } from 'react'

import { CheckField } from '@/components/form/CheckField'
import { DialogForm } from '@/components/form/DialogForm'
import { FormDialog } from '@/components/form/FormDialog'
import { TextareaField } from '@/components/form/TextareaField'
import { TextField } from '@/components/form/TextField'
import { writeFailure } from '@/components/form/writeFailure'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { toast } from '@/components/ui/toast'
import { todayInBusinessZone } from '@/lib/dates'
import { formatDate } from '@/lib/format'

import { useCheckOut, useSaveHandoverDraft } from '../queries'
import type { Handover, Stay } from '../types'
import { draftHeader, type HandoverDialogProps } from './handoverDraft'
import { HandoverDialogBody, SaveDraftButton } from './HandoverFormParts'
import { HandoverLinesEditor } from './HandoverLinesEditor'
import { checkOutLines, lineErrors, toInput, type LineDraft, type PickedPerson } from './handoverLines'
import { PersonSelect } from './PersonSelect'
import { hasErrors, optional, requiredDate } from './stayForm'
import { useStayReload } from './useStayReload'

/**
 * Trả chỗ kèm biên bản trả (spec Đợt 13, H8, H9): bắt đầu từ các mục của biên bản nhận, ghi kết quả đối
 * chiếu, ý kiến bảo lưu, lúc tiếp quản; tùy chọn đánh dấu địa điểm cần chuẩn bị. Soạn dở thì lưu nháp.
 */
export function CheckOutDialog({ ws, stay, open, onOpenChange }: HandoverDialogProps) {
  return (
    <FormDialog open={open} onOpenChange={onOpenChange} title="Trả chỗ" description={`${stay.personFullName} tại ${stay.placeName}`}>
      <HandoverDialogBody ws={ws} stay={stay}>
        {(parts) => (
          <CheckOutForm
            ws={ws}
            stay={stay}
            baseline={parts.confirmed('CHECK_IN')}
            draft={parts.draft('CHECK_OUT')}
            onDone={() => onOpenChange(false)}
          />
        )}
      </HandoverDialogBody>
    </FormDialog>
  )
}

function CheckOutForm({
  ws,
  stay,
  baseline,
  draft,
  onDone,
}: {
  ws: string
  stay: Stay
  baseline: Handover | null
  draft: Handover | null
  onDone: () => void
}) {
  const checkOut = useCheckOut(ws)
  const saveDraft = useSaveHandoverDraft(ws)
  const reload = useStayReload(ws, stay, checkOut.reset)
  const today = todayInBusinessZone()
  const [lastDay, setLastDay] = useState(draft?.lastDay ?? today)
  const [handedOn, setHandedOn] = useState(draft?.handedOn ?? today)
  const [handedTime, setHandedTime] = useState(draft?.handedTime ?? '')
  const [staff, setStaff] = useState<PickedPerson | null>(draft?.staffId ? { id: draft.staffId, fullName: draft.staffName ?? '' } : null)
  const [counterpart, setCounterpart] = useState(draft?.counterpart ?? '')
  const [note, setNote] = useState(draft?.note ?? '')
  const [dissent, setDissent] = useState(draft?.dissent ?? '')
  const [lines, setLines] = useState<LineDraft[]>(() => checkOutLines(baseline?.lines ?? [], draft?.lines ?? null))
  const [markPrep, setMarkPrep] = useState(false)
  const [prepReason, setPrepReason] = useState('')
  const [prepDue, setPrepDue] = useState('')
  const [prepAssignee, setPrepAssignee] = useState<PickedPerson | null>(null)
  const [errors, setErrors] = useState<Record<string, string | undefined>>({})
  const [problems, setProblems] = useState(lineErrors([]))

  const header = () => ({
    lastDay: lastDay || undefined,
    handedOn: handedOn || undefined,
    handedTime: handedTime || undefined,
    staffId: staff?.id,
    counterpart: optional(counterpart),
    note: optional(note),
    dissent: optional(dissent),
    lines: lines.map((line) => toInput(line, 'CHECK_OUT')),
  })

  /** Ngày ở cuối ≥ ngày nhận và ≤ hôm nay; ngày tiếp quản ≥ ngày ở cuối và ≤ hôm nay (H8). */
  function dateErrors() {
    const notFuture = (date: string) => (date > today ? 'Không được sau hôm nay' : undefined)
    return {
      lastDay:
        requiredDate(lastDay, 'ngày ở cuối') ??
        (lastDay < stay.startDate ? `Không được trước ngày nhận ${formatDate(stay.startDate)}` : notFuture(lastDay)),
      handedOn:
        requiredDate(handedOn, 'ngày tiếp quản') ??
        (lastDay !== '' && handedOn < lastDay ? 'Không được trước ngày ở cuối' : notFuture(handedOn)),
    }
  }

  function submit(event: React.FormEvent) {
    event.preventDefault()
    const found = {
      ...dateErrors(),
      staff: staff == null ? 'Chọn người phụ trách' : undefined,
      prepReason: markPrep && prepReason.trim() === '' ? 'Nhập việc cần chuẩn bị' : undefined,
    }
    const lineProblems = lineErrors(lines)
    setErrors(found)
    setProblems(lineProblems)
    if (hasErrors(found) || Object.keys(lineProblems).length > 0) return
    const prep = markPrep ? { reason: prepReason.trim(), dueOn: optional(prepDue), assigneeId: prepAssignee?.id } : undefined
    checkOut.mutate(
      { id: stay.id, body: { version: stay.version, ...header(), lastDay, handedOn, prep } },
      {
        onSuccess: () => {
          toast.add({ title: 'Đã trả chỗ', type: 'success' })
          onDone()
        },
      },
    )
  }

  function save() {
    const lineProblems = lineErrors(lines)
    setProblems(lineProblems)
    if (Object.keys(lineProblems).length > 0) return
    saveDraft.mutate(
      { id: stay.id, kind: 'CHECK_OUT', body: draftHeader(draft, header()) },
      {
        onSuccess: () => {
          toast.add({ title: 'Đã lưu nháp biên bản trả', type: 'success' })
          onDone()
        },
      },
    )
  }

  const failure = writeFailure(checkOut.error, reload)
  return (
    <DialogForm
      onSubmit={submit}
      onCancel={onDone}
      submitLabel="Trả chỗ"
      pending={checkOut.isPending || saveDraft.isPending}
      conflict={failure.conflict}
      errors={[...failure.errors, ...(saveDraft.error ? [saveDraft.error.detail] : [])]}
      extra={<SaveDraftButton onClick={save} pending={saveDraft.isPending} />}
    >
      {baseline == null && (
        <Alert>
          <InfoIcon aria-hidden="true" />
          <AlertDescription>
            Chưa có mốc đối chiếu: lượt này không có biên bản nhận đã xác nhận, nên các mục chỉ ghi lại hiện trạng lúc trả.
          </AlertDescription>
        </Alert>
      )}
      <div className="grid gap-4 sm:grid-cols-3">
        <TextField
          label="Ngày ở cuối"
          type="date"
          required
          value={lastDay}
          onChange={(event) => setLastDay(event.target.value)}
          error={errors.lastDay}
        />
        <TextField
          label="Ngày tiếp quản"
          type="date"
          required
          value={handedOn}
          onChange={(event) => setHandedOn(event.target.value)}
          error={errors.handedOn}
        />
        <TextField label="Giờ tiếp quản" type="time" value={handedTime} onChange={(event) => setHandedTime(event.target.value)} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <PersonSelect
          ws={ws}
          label="Người phụ trách"
          required
          value={staff}
          onChange={setStaff}
          description="Người tiếp quản chỗ"
          error={errors.staff}
        />
        <TextField
          label="Bên trả"
          maxLength={150}
          placeholder={stay.personFullName}
          value={counterpart}
          onChange={(event) => setCounterpart(event.target.value)}
          description="Để trống là chính người ở; ghi tên nếu người đại diện trả"
        />
      </div>
      <TextareaField label="Ghi chú" rows={2} maxLength={1000} value={note} onChange={(event) => setNote(event.target.value)} />
      <TextareaField
        label="Ý kiến bảo lưu"
        rows={2}
        maxLength={1000}
        value={dissent}
        onChange={(event) => setDissent(event.target.value)}
        description="Điều bên trả không đồng ý với kết quả đối chiếu"
      />
      <HandoverLinesEditor
        ws={ws}
        placeId={stay.placeId}
        kind="CHECK_OUT"
        hasBaseline={baseline != null}
        lines={lines}
        onChange={setLines}
        errors={problems}
      />
      <div className="flex flex-col gap-3">
        <CheckField label="Đánh dấu cần chuẩn bị" checked={markPrep} onChange={setMarkPrep} />
        {markPrep && (
          <div className="grid gap-3 rounded-md bg-muted/50 p-3 sm:grid-cols-2">
            <TextField
              label="Việc cần chuẩn bị"
              required
              maxLength={500}
              value={prepReason}
              onChange={(event) => setPrepReason(event.target.value)}
              error={errors.prepReason}
              description={`${stay.placeName} sẽ chưa nhận người mới cho tới khi xác nhận xong`}
            />
            <TextField label="Hạn chuẩn bị" type="date" value={prepDue} onChange={(event) => setPrepDue(event.target.value)} />
            <PersonSelect ws={ws} label="Người chuẩn bị" value={prepAssignee} onChange={setPrepAssignee} />
          </div>
        )}
      </div>
    </DialogForm>
  )
}
