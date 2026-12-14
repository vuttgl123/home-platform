import { useState } from 'react'
import { Link } from 'react-router'

import { DialogForm } from '@/components/form/DialogForm'
import { FormDialog } from '@/components/form/FormDialog'
import { TextareaField } from '@/components/form/TextareaField'
import { TextField } from '@/components/form/TextField'
import { writeFailure } from '@/components/form/writeFailure'
import { toast } from '@/components/ui/toast'
import { addDays, todayInBusinessZone } from '@/lib/dates'
import { formatDate } from '@/lib/format'

import { useStayChecklist } from '../checklist-api'
import { useCheckIn, usePlacePrep, useSaveHandoverDraft } from '../queries'
import type { Handover, Stay } from '../types'
import { CapacityGate } from './CapacityGate'
import { draftHeader, type HandoverDialogProps } from './handoverDraft'
import { HandoverDialogBody, PlaceNotReady, SaveDraftButton } from './HandoverFormParts'
import { HandoverLinesEditor } from './HandoverLinesEditor'
import { fromSaved, lineErrors, toInput, type LineDraft, type PickedPerson } from './handoverLines'
import { PersonSelect } from './PersonSelect'
import { hasErrors, optional, requiredDate } from './stayForm'
import { isCapacityRefusal, useCapacityGate } from './useCapacityGate'
import { useStayReload } from './useStayReload'

/** Nhận chỗ kèm biên bản nhận (spec Đợt 13, H8, H9); soạn dở thì lưu nháp, lần sau mở lại đúng nháp đó. */
export function CheckInDialog({ ws, stay, open, onOpenChange }: HandoverDialogProps) {
  return (
    <FormDialog open={open} onOpenChange={onOpenChange} title="Nhận chỗ" description={`${stay.personFullName} tại ${stay.placeName}`}>
      <HandoverDialogBody ws={ws} stay={stay}>
        {(parts) => <CheckInForm ws={ws} stay={stay} draft={parts.draft('CHECK_IN')} onDone={() => onOpenChange(false)} />}
      </HandoverDialogBody>
    </FormDialog>
  )
}

function CheckInForm({ ws, stay, draft, onDone }: { ws: string; stay: Stay; draft: Handover | null; onDone: () => void }) {
  const checkIn = useCheckIn(ws)
  const saveDraft = useSaveHandoverDraft(ws)
  const reload = useStayReload(ws, stay, checkIn.reset)
  const preps = usePlacePrep(ws, stay.placeId)
  const checklist = useStayChecklist(ws, stay.id)
  const today = todayInBusinessZone()
  const [handedOn, setHandedOn] = useState(draft?.handedOn ?? today)
  const [staff, setStaff] = useState<PickedPerson | null>(draft?.staffId ? { id: draft.staffId, fullName: draft.staffName ?? '' } : null)
  const [counterpart, setCounterpart] = useState(draft?.counterpart ?? '')
  const [note, setNote] = useState(draft?.note ?? '')
  const [lines, setLines] = useState<LineDraft[]>(draft?.lines.map(fromSaved) ?? [])
  const [errors, setErrors] = useState<Record<string, string | undefined>>({})
  const [problems, setProblems] = useState(lineErrors([]))
  const planned = stay.plannedStartDate ?? stay.startDate
  // Đến sớm hơn lịch thì các ngày thêm vào phải còn chỗ (H7); đến đúng hay muộn hơn thì không cần kiểm.
  const early = handedOn !== '' && handedOn < planned
  const gate = useCapacityGate(
    ws,
    early ? stay.placeId : null,
    { startDate: handedOn || planned, endDate: addDays(planned, -1), excludeOccupancyId: stay.id },
    checkIn.error,
  )
  const hasOpenConditions = (preps.data ?? []).length > 0
  const notReady = checkIn.error?.code === 'PLACE_NOT_READY' || hasOpenConditions
  const incomplete = checkIn.error?.code === 'CHECKLIST_INCOMPLETE'
    || Boolean(checklist.data?.steps.some((step) => step.required && step.outcome !== 'PASS'))
  const shared = { staffId: staff?.id, counterpart: optional(counterpart), note: optional(note) }

  function dateError(): string | undefined {
    if (handedOn === '') return requiredDate(handedOn, 'ngày nhận')
    if (handedOn > today) return 'Không được sau hôm nay'
    if (stay.plannedEndDate != null && handedOn > stay.plannedEndDate) {
      return `Sau ngày cuối dự kiến ${formatDate(stay.plannedEndDate)}: dời lịch trước khi nhận chỗ`
    }
    return undefined
  }

  function submit(event: React.FormEvent) {
    event.preventDefault()
    const found = { handedOn: dateError() }
    const lineProblems = lineErrors(lines)
    setErrors(found)
    setProblems(lineProblems)
    const overCapacityReason = gate.prepare()
    if (hasOpenConditions || incomplete || hasErrors(found) || Object.keys(lineProblems).length > 0 || overCapacityReason === false) return
    checkIn.mutate(
      {
        id: stay.id,
        body: { version: stay.version, handedOn, ...shared, lines: lines.map((line) => toInput(line, 'CHECK_IN')), overCapacityReason },
      },
      {
        onSuccess: () => {
          toast.add({ title: 'Đã nhận chỗ', type: 'success' })
          onDone()
        },
        onError: (error) => {
          if (error.code === 'PLACE_NOT_READY') void preps.refetch()
          if (error.code === 'CHECKLIST_INCOMPLETE') void checklist.refetch()
        },
      },
    )
  }

  function save() {
    const lineProblems = lineErrors(lines)
    setProblems(lineProblems)
    if (Object.keys(lineProblems).length > 0) return
    saveDraft.mutate(
      {
        id: stay.id,
        kind: 'CHECK_IN',
        body: draftHeader(draft, { handedOn: handedOn || undefined, ...shared, lines: lines.map((line) => toInput(line, 'CHECK_IN')) }),
      },
      {
        onSuccess: () => {
          toast.add({ title: 'Đã lưu nháp biên bản nhận', type: 'success' })
          onDone()
        },
      },
    )
  }

  const refused = isCapacityRefusal(checkIn.error) || checkIn.error?.code === 'PLACE_NOT_READY' || checkIn.error?.code === 'CHECKLIST_INCOMPLETE'
  const failure = writeFailure(refused ? null : checkIn.error, reload)
  return (
    <DialogForm
      onSubmit={submit}
      onCancel={onDone}
      submitLabel="Nhận chỗ"
      pending={checkIn.isPending || saveDraft.isPending}
      disabled={gate.blocked || hasOpenConditions || incomplete}
      conflict={failure.conflict}
      errors={[...failure.errors, ...(saveDraft.error ? [saveDraft.error.detail] : [])]}
      notice={
        <>
          {notReady && <PlaceNotReady ws={ws} placeId={stay.placeId} conditions={preps.data ?? []} />}
          {incomplete && <p className="record-note">Còn mục bắt buộc chưa đạt.{' '}
            <Link className="font-medium text-primary hover:underline" to={`/w/${ws}/stays/${stay.id}#kiem-tra-phong`} onClick={onDone}>Mở phiếu kiểm tra phòng</Link>
          </p>}
          <CapacityGate placeName={stay.placeName} gate={gate} />
        </>
      }
      extra={<SaveDraftButton onClick={save} pending={saveDraft.isPending} />}
    >
      {preps.data?.length === 0 && !notReady && !incomplete && <p role="status" className="text-sm font-medium">Sẵn sàng bàn giao</p>}
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label="Ngày nhận"
          type="date"
          required
          value={handedOn}
          onChange={(event) => setHandedOn(event.target.value)}
          error={errors.handedOn}
          description={`Dự kiến ${formatDate(planned)}`}
        />
        <PersonSelect ws={ws} label="Người phụ trách" value={staff} onChange={setStaff} description="Người giao chỗ" />
      </div>
      <TextField
        label="Bên nhận"
        maxLength={150}
        placeholder={stay.personFullName}
        value={counterpart}
        onChange={(event) => setCounterpart(event.target.value)}
        description="Để trống là chính người ở; ghi tên nếu người đại diện nhận"
      />
      <TextareaField label="Ghi chú" rows={2} maxLength={1000} value={note} onChange={(event) => setNote(event.target.value)} />
      <HandoverLinesEditor ws={ws} placeId={stay.placeId} kind="CHECK_IN" hasBaseline={false} lines={lines} onChange={setLines} errors={problems} />
    </DialogForm>
  )
}
