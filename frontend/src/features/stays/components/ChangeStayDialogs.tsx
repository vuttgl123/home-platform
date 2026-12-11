import { useState } from 'react'

import { DialogForm } from '@/components/form/DialogForm'
import { FormDialog } from '@/components/form/FormDialog'
import { TextareaField } from '@/components/form/TextareaField'
import { TextField } from '@/components/form/TextField'
import { writeFailure } from '@/components/form/writeFailure'
import { toast } from '@/components/ui/toast'
import { PlaceField, type PlaceSearchResult } from '@/features/places'
import { addDays, todayInBusinessZone } from '@/lib/dates'

import {
  useCancelStay,
  useContactStay,
  useCorrectStay,
  useExtendStay,
  useMoveStay,
  useReinstateStay,
  useReportReturn,
  useRescheduleStay,
} from '../queries'
import type { Stay } from '../types'
import { CapacityGate } from './CapacityGate'
import { isCapacityRefusal, useCapacityGate } from './useCapacityGate'
import { endBefore, hasErrors, optional, reasonError, requiredDate } from './stayForm'
import { useStayReload } from './useStayReload'

/** Hộp thoại của một thao tác trên lượt: tiêu đề, dòng "người tại chỗ" bên dưới, form bên trong. */
type DialogProps = { ws: string; stay: Stay; open: boolean; onOpenChange: (open: boolean) => void }
type FormProps = { ws: string; stay: Stay; onDone: () => void }

function StayDialog({ title, form: Form, ...props }: DialogProps & { title: string; form: (props: FormProps) => React.ReactNode }) {
  return (
    <FormDialog
      open={props.open}
      onOpenChange={props.onOpenChange}
      size="sm"
      title={title}
      description={`${props.stay.personFullName} tại ${props.stay.placeName}`}
    >
      <Form ws={props.ws} stay={props.stay} onDone={() => props.onOpenChange(false)} />
    </FormDialog>
  )
}

/** Ô lý do bắt buộc của các thao tác đổi kế hoạch (H8); lý do vào nhật ký lượt. */
function ReasonField({ value, onChange, error }: { value: string; onChange: (value: string) => void; error?: string }) {
  return <TextareaField label="Lý do" required rows={2} maxLength={500} value={value} onChange={(event) => onChange(event.target.value)} error={error} />
}

function done(title: string, onDone: () => void) {
  toast.add({ title, type: 'success' })
  onDone()
}

// Dời lịch hoặc đổi chỗ

export function RescheduleDialog(props: DialogProps) {
  return <StayDialog title="Dời lịch / đổi chỗ" form={RescheduleForm} {...props} />
}

function RescheduleForm({ ws, stay, onDone }: FormProps) {
  const reschedule = useRescheduleStay(ws)
  const reload = useStayReload(ws, stay, reschedule.reset)
  const [place, setPlace] = useState<PlaceSearchResult | null>(null)
  const [start, setStart] = useState(stay.plannedStartDate ?? stay.startDate)
  const [end, setEnd] = useState(stay.plannedEndDate ?? '')
  const [reason, setReason] = useState('')
  const [errors, setErrors] = useState<Record<string, string | undefined>>({})
  const target = place ?? { id: stay.placeId, name: stay.placeName }
  const gate = useCapacityGate(ws, target.id, { startDate: start, endDate: end || undefined, excludeOccupancyId: stay.id }, reschedule.error)

  function submit(event: React.FormEvent) {
    event.preventDefault()
    const found = { start: requiredDate(start, 'ngày nhận dự kiến'), end: endBefore(start, end), reason: reasonError(reason) }
    setErrors(found)
    const overCapacityReason = gate.prepare()
    if (hasErrors(found) || overCapacityReason === false) return
    reschedule.mutate(
      {
        id: stay.id,
        body: { version: stay.version, placeId: place?.id, plannedStartDate: start, plannedEndDate: optional(end), reason: reason.trim(), overCapacityReason },
      },
      { onSuccess: () => done('Đã dời lịch', onDone) },
    )
  }

  return (
    <DialogForm
      onSubmit={submit}
      onCancel={onDone}
      submitLabel="Lưu"
      pending={reschedule.isPending}
      disabled={gate.blocked}
      {...writeFailure(isCapacityRefusal(reschedule.error) ? null : reschedule.error, reload)}
      notice={<CapacityGate placeName={target.name} gate={gate} />}
    >
      <PlaceField
        ws={ws}
        label="Đổi sang chỗ khác"
        searchLabel="Tìm địa điểm"
        hint={`Để trống nếu vẫn ở ${stay.placeName}`}
        exclude={[stay.placeId]}
        value={place}
        onChange={setPlace}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Ngày nhận dự kiến" type="date" required value={start} onChange={(event) => setStart(event.target.value)} error={errors.start} />
        <TextField
          label="Ngày cuối dự kiến"
          type="date"
          description="Để trống nếu chưa biết"
          value={end}
          onChange={(event) => setEnd(event.target.value)}
          error={errors.end}
        />
      </div>
      <ReasonField value={reason} onChange={setReason} error={errors.reason} />
    </DialogForm>
  )
}

// Gia hạn

export function ExtendDialog(props: DialogProps) {
  return <StayDialog title="Gia hạn" form={ExtendForm} {...props} />
}

/** Phần thời gian tăng thêm của một lần gia hạn, để kiểm sức chứa (H7); rút ngắn thì không cần kiểm. */
function addedRange(oldEnd: string | null, newEnd: string): { startDate: string; endDate?: string } | null {
  if (oldEnd == null) return null
  if (newEnd === '') return { startDate: addDays(oldEnd, 1) }
  return newEnd > oldEnd ? { startDate: addDays(oldEnd, 1), endDate: newEnd } : null
}

function ExtendForm({ ws, stay, onDone }: FormProps) {
  const extend = useExtendStay(ws)
  const reload = useStayReload(ws, stay, extend.reset)
  const [end, setEnd] = useState(stay.endDate ?? '')
  const [reason, setReason] = useState('')
  const [errors, setErrors] = useState<Record<string, string | undefined>>({})
  const added = addedRange(stay.endDate, end)
  const gate = useCapacityGate(ws, added ? stay.placeId : null, { ...(added ?? { startDate: stay.startDate }), excludeOccupancyId: stay.id }, extend.error)

  function submit(event: React.FormEvent) {
    event.preventDefault()
    const found = { end: endBefore(stay.startDate, end), reason: reasonError(reason) }
    setErrors(found)
    const overCapacityReason = gate.prepare()
    if (hasErrors(found) || overCapacityReason === false) return
    extend.mutate(
      { id: stay.id, body: { version: stay.version, plannedEndDate: optional(end), reason: reason.trim(), overCapacityReason } },
      { onSuccess: () => done('Đã đổi ngày cuối dự kiến', onDone) },
    )
  }

  return (
    <DialogForm
      onSubmit={submit}
      onCancel={onDone}
      submitLabel="Lưu"
      pending={extend.isPending}
      disabled={gate.blocked}
      {...writeFailure(isCapacityRefusal(extend.error) ? null : extend.error, reload)}
      notice={<CapacityGate placeName={stay.placeName} gate={gate} />}
    >
      <TextField
        label="Ngày cuối dự kiến"
        type="date"
        description="Để trống nếu chưa biết ngày đi"
        value={end}
        onChange={(event) => setEnd(event.target.value)}
        error={errors.end}
      />
      <ReasonField value={reason} onChange={setReason} error={errors.reason} />
    </DialogForm>
  )
}

// Ghi liên hệ

export function ContactDialog(props: DialogProps) {
  return <StayDialog title="Ghi liên hệ" form={ContactForm} {...props} />
}

function ContactForm({ ws, stay, onDone }: FormProps) {
  const contact = useContactStay(ws)
  const reload = useStayReload(ws, stay, contact.reset)
  const [note, setNote] = useState('')
  const [reviewOn, setReviewOn] = useState(stay.reviewOn ?? '')
  const [error, setError] = useState<string | undefined>()

  function submit(event: React.FormEvent) {
    event.preventDefault()
    const problem = note.trim() === '' ? 'Ghi nội dung liên hệ' : undefined
    setError(problem)
    if (problem) return
    contact.mutate(
      { id: stay.id, body: { version: stay.version, note: note.trim(), reviewOn: optional(reviewOn) } },
      { onSuccess: () => done('Đã ghi liên hệ', onDone) },
    )
  }

  return (
    <DialogForm onSubmit={submit} onCancel={onDone} submitLabel="Ghi" pending={contact.isPending} {...writeFailure(contact.error, reload)}>
      <TextareaField label="Nội dung" required rows={3} maxLength={500} value={note} onChange={(event) => setNote(event.target.value)} error={error} />
      <TextField
        label="Mốc xem lại"
        type="date"
        description="Ngày cần xem lại lượt này; hiện trong Việc cần làm"
        value={reviewOn}
        onChange={(event) => setReviewOn(event.target.value)}
      />
    </DialogForm>
  )
}

// Báo đã dọn

export function ReportReturnDialog(props: DialogProps) {
  return <StayDialog title="Báo đã dọn" form={ReportReturnForm} {...props} />
}

function ReportReturnForm({ ws, stay, onDone }: FormProps) {
  const report = useReportReturn(ws)
  const reload = useStayReload(ws, stay, report.reset)
  const [note, setNote] = useState('')

  function submit(event: React.FormEvent) {
    event.preventDefault()
    report.mutate(
      { id: stay.id, body: { version: stay.version, note: optional(note) } },
      { onSuccess: () => done('Đã ghi nhận, chờ xác minh trả chỗ', onDone) },
    )
  }

  return (
    <DialogForm onSubmit={submit} onCancel={onDone} submitLabel="Ghi nhận" pending={report.isPending} {...writeFailure(report.error, reload)}>
      <p className="text-sm text-muted-foreground">Lượt vẫn giữ chỗ cho tới khi trả chỗ có biên bản.</p>
      <TextareaField label="Ghi chú" rows={2} maxLength={500} value={note} onChange={(event) => setNote(event.target.value)} />
    </DialogForm>
  )
}

// Hủy

export function CancelStayDialog(props: DialogProps) {
  return <StayDialog title="Hủy lượt" form={CancelForm} {...props} />
}

function CancelForm({ ws, stay, onDone }: FormProps) {
  const cancel = useCancelStay(ws)
  const reload = useStayReload(ws, stay, cancel.reset)
  const [reason, setReason] = useState('')
  const [error, setError] = useState<string | undefined>()

  function submit(event: React.FormEvent) {
    event.preventDefault()
    const problem = reasonError(reason)
    setError(problem)
    if (problem) return
    cancel.mutate({ id: stay.id, body: { version: stay.version, reason: reason.trim() } }, { onSuccess: () => done('Đã hủy lượt', onDone) })
  }

  return (
    <DialogForm
      onSubmit={submit}
      onCancel={onDone}
      submitLabel="Hủy lượt"
      destructive
      pending={cancel.isPending}
      {...writeFailure(cancel.error, reload)}
    >
      <p className="text-sm text-muted-foreground">Lượt thôi giữ chỗ. Nếu hủy nhầm, khôi phục được từ trang lượt.</p>
      <ReasonField value={reason} onChange={setReason} error={error} />
    </DialogForm>
  )
}

// Khôi phục lượt hủy nhầm

export function ReinstateDialog(props: DialogProps) {
  return <StayDialog title="Khôi phục lượt" form={ReinstateForm} {...props} />
}

function ReinstateForm({ ws, stay, onDone }: FormProps) {
  const reinstate = useReinstateStay(ws)
  const reload = useStayReload(ws, stay, reinstate.reset)
  const [reason, setReason] = useState('')
  const [error, setError] = useState<string | undefined>()
  const gate = useCapacityGate(ws, stay.placeId, { startDate: stay.startDate, endDate: stay.endDate ?? undefined, excludeOccupancyId: stay.id }, reinstate.error)

  function submit(event: React.FormEvent) {
    event.preventDefault()
    const problem = reasonError(reason)
    setError(problem)
    const overCapacityReason = gate.prepare()
    if (problem || overCapacityReason === false) return
    reinstate.mutate(
      { id: stay.id, body: { version: stay.version, reason: reason.trim(), overCapacityReason } },
      { onSuccess: () => done('Đã khôi phục lượt', onDone) },
    )
  }

  return (
    <DialogForm
      onSubmit={submit}
      onCancel={onDone}
      submitLabel="Khôi phục"
      pending={reinstate.isPending}
      disabled={gate.blocked}
      {...writeFailure(isCapacityRefusal(reinstate.error) ? null : reinstate.error, reload)}
      notice={<CapacityGate placeName={stay.placeName} gate={gate} />}
    >
      <p className="text-sm text-muted-foreground">
        Chỉ dùng khi hủy nhầm. Người đã hủy đúng mà quay lại thì xếp một lượt mới.
      </p>
      <ReasonField value={reason} onChange={setReason} error={error} />
    </DialogForm>
  )
}

// Chuyển chỗ

export function MoveStayDialog(props: DialogProps) {
  return <StayDialog title="Chuyển chỗ" form={MoveForm} {...props} />
}

/** Một lần gọi: tạo lượt chờ nhận ở chỗ mới, đặt ngày ở cuối của chỗ cũ (H8). Nhận và trả là hai bước riêng. */
function MoveForm({ ws, stay, onDone }: FormProps) {
  const move = useMoveStay(ws)
  const reload = useStayReload(ws, stay, move.reset)
  const today = todayInBusinessZone()
  const [place, setPlace] = useState<PlaceSearchResult | null>(null)
  const [start, setStart] = useState(today)
  const [end, setEnd] = useState(stay.endDate ?? '')
  const [leaveOn, setLeaveOn] = useState(today)
  const [reason, setReason] = useState('')
  const [errors, setErrors] = useState<Record<string, string | undefined>>({})
  const gate = useCapacityGate(ws, place?.id ?? null, { startDate: start, endDate: end || undefined }, move.error)

  function submit(event: React.FormEvent) {
    event.preventDefault()
    const found = {
      place: place == null ? 'Chọn chỗ mới' : undefined,
      start: requiredDate(start, 'ngày nhận chỗ mới'),
      end: endBefore(start, end),
      leaveOn: requiredDate(leaveOn, 'ngày ở cuối chỗ cũ') ?? endBefore(stay.startDate, leaveOn),
      reason: reasonError(reason),
    }
    setErrors(found)
    const overCapacityReason = gate.prepare()
    if (hasErrors(found) || overCapacityReason === false || place == null) return
    move.mutate(
      {
        id: stay.id,
        body: {
          version: stay.version,
          placeId: place.id,
          plannedStartDate: start,
          plannedEndDate: optional(end),
          leaveOn,
          reason: reason.trim(),
          overCapacityReason,
        },
      },
      { onSuccess: (created) => done(`Đã xếp chỗ mới ở ${created.placeName}`, onDone) },
    )
  }

  return (
    <DialogForm
      onSubmit={submit}
      onCancel={onDone}
      submitLabel="Chuyển chỗ"
      pending={move.isPending}
      disabled={gate.blocked}
      {...writeFailure(isCapacityRefusal(move.error) ? null : move.error, reload)}
      notice={place && <CapacityGate placeName={place.name} gate={gate} />}
    >
      <PlaceField
        ws={ws}
        label="Chỗ mới"
        searchLabel="Tìm địa điểm"
        required
        exclude={[stay.placeId]}
        error={place == null ? errors.place : undefined}
        value={place}
        onChange={setPlace}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Ngày nhận chỗ mới" type="date" required value={start} onChange={(event) => setStart(event.target.value)} error={errors.start} />
        <TextField
          label="Ngày cuối dự kiến ở chỗ mới"
          type="date"
          description="Để trống nếu chưa biết"
          value={end}
          onChange={(event) => setEnd(event.target.value)}
          error={errors.end}
        />
      </div>
      <TextField
        label="Ngày ở cuối chỗ cũ"
        type="date"
        required
        description={`Ngày cuối dự kiến ở ${stay.placeName}; trả chỗ cũ là một bước riêng`}
        value={leaveOn}
        onChange={(event) => setLeaveOn(event.target.value)}
        error={errors.leaveOn}
      />
      <ReasonField value={reason} onChange={setReason} error={errors.reason} />
    </DialogForm>
  )
}

// Đính chính ngày

export function CorrectStayDialog(props: DialogProps) {
  return <StayDialog title="Đính chính ngày" form={CorrectForm} {...props} />
}

/** Sửa ngày nhận hay ngày ở cuối thực tế (H8): là sự việc đã xảy ra, nên không chặn theo sức chứa. */
function CorrectForm({ ws, stay, onDone }: FormProps) {
  const correct = useCorrectStay(ws)
  const reload = useStayReload(ws, stay, correct.reset)
  const ended = stay.stage === 'ENDED'
  const [start, setStart] = useState(stay.startDate)
  const [end, setEnd] = useState(stay.endDate ?? '')
  const [reason, setReason] = useState('')
  const [errors, setErrors] = useState<Record<string, string | undefined>>({})

  function submit(event: React.FormEvent) {
    event.preventDefault()
    const found = {
      start: requiredDate(start, 'ngày nhận thực tế'),
      end: ended ? (requiredDate(end, 'ngày ở cuối thực tế') ?? endBefore(start, end)) : undefined,
      reason: reasonError(reason),
    }
    setErrors(found)
    if (hasErrors(found)) return
    correct.mutate(
      { id: stay.id, body: { version: stay.version, startDate: start, endDate: ended ? end : undefined, reason: reason.trim() } },
      { onSuccess: () => done('Đã đính chính ngày', onDone) },
    )
  }

  return (
    <DialogForm onSubmit={submit} onCancel={onDone} submitLabel="Lưu" pending={correct.isPending} {...writeFailure(correct.error, reload)}>
      <TextField label="Ngày nhận thực tế" type="date" required value={start} onChange={(event) => setStart(event.target.value)} error={errors.start} />
      {ended && (
        <TextField label="Ngày ở cuối thực tế" type="date" required value={end} onChange={(event) => setEnd(event.target.value)} error={errors.end} />
      )}
      <ReasonField value={reason} onChange={setReason} error={errors.reason} />
    </DialogForm>
  )
}
