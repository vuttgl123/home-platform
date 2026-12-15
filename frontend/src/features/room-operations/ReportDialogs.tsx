import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'

import type { ApiError } from '@/api'
import { DialogForm } from '@/components/form/DialogForm'
import { FormDialog } from '@/components/form/FormDialog'
import { SelectField } from '@/components/form/SelectField'
import { TextField } from '@/components/form/TextField'
import { TextareaField } from '@/components/form/TextareaField'
import { Button } from '@/components/ui/button'
import { useOccupanciesOfPerson } from '@/features/people'
import { formatDate } from '@/lib/format'
import { randomRequestId } from '@/lib/ids'

import { changeReport, createReport, type ChangeReport, type CreateReport, type ReportDetail } from './api'
import { PersonField, RoomField } from './fields'
import { channelLabels, formData, localInputTime, options, reportActions, severityLabels } from './values'

type PersonOrPlace = { id: string; name: string }

export function NewReportDialog({ ws, initialRoom, initialReporter, initialStay, onClose }: {
  ws: string; initialRoom: PersonOrPlace | null; initialReporter: PersonOrPlace | null; initialStay?: string; onClose: () => void
}) {
  const [room, setRoom] = useState(initialRoom)
  const [reporter, setReporter] = useState(initialReporter)
  const [owner, setOwner] = useState<PersonOrPlace | null>(null)
  const [stay, setStay] = useState(initialStay ?? '')
  const [requestKey] = useState(randomRequestId)
  const [received, setReceived] = useState(() => localInputTime())
  const [nextUpdate] = useState(() => localInputTime(new Date(Date.now() + 3_600_000)))
  const stays = useOccupanciesOfPerson(ws, reporter?.id ?? '')
  const stayOptions = stays.items.filter((row) => row.placeId === room?.id && row.stage !== 'PLANNED' && row.stage !== 'CANCELLED')
  const client = useQueryClient()
  const navigate = useNavigate()
  const save = useMutation<ReportDetail, ApiError, CreateReport>({
    mutationFn: (body) => createReport(ws, body),
    onSuccess: (data) => {
      client.setQueryData(['resident-report', ws, data.report.id], data)
      navigate(`/w/${ws}/room-operations/reports/${data.report.id}`)
    },
  })
  function submit(event: FormEvent<HTMLFormElement>) {
    const fields = formData(event)
    if (!fields || !reporter || !owner) return
    save.mutate({ requestKey, placeId: room?.id, occupancyId: stay || undefined, reporterId: reporter.id, ownerId: owner.id,
      receivedAt: fields.instant('received')!, observedAt: fields.instant('observed'), nextUpdateAt: fields.instant('next')!,
      channel: fields.text('channel') as CreateReport['channel'], description: fields.text('description') })
  }
  return <FormDialog open title="Ghi phản ánh của người ở" onOpenChange={(open) => { if (!open && !save.isPending) onClose() }}>
    <DialogForm onSubmit={submit} onCancel={onClose} submitLabel="Ghi nhận" pending={save.isPending} disabled={!reporter || !owner}
      errors={save.error ? [save.error.detail] : []}>
      <PersonField ws={ws} label="Người báo" value={reporter} onChange={(person) => { setReporter(person); setStay('') }} />
      <RoomField ws={ws} label="Phòng được báo" value={room} onChange={(place) => { setRoom(place); setStay('') }} />
      {room && reporter && <div className="grid gap-2">
        <SelectField label="Lượt cư trú liên quan" value={stay} onChange={(event) => setStay(event.target.value)} options={[
          { value: '', label: 'Chờ xác minh lượt cư trú' },
          ...(stay && !stayOptions.some((row) => row.id === stay) ? [{ value: stay, label: 'Lượt cư trú đã chọn' }] : []),
          ...stayOptions.map((row) => ({ value: row.id, label: `${row.placeName} · ${formatDate(row.startDate)}${row.endDate ? ` – ${formatDate(row.endDate)}` : ''}` })),
        ]} />
        {stays.hasMore && <Button type="button" size="sm" variant="outline" className="w-fit" onClick={stays.loadMore}>Tải thêm lượt cư trú</Button>}
      </div>}
      <PersonField ws={ws} label="Đầu mối phản hồi" value={owner} onChange={setOwner} />
      <SelectField name="channel" label="Kênh tiếp nhận" required options={options(channelLabels)} />
      <TextareaField name="description" label="Nội dung người ở báo" required maxLength={1000} />
      <TextField name="received" type="datetime-local" label="Giờ tiếp nhận (giờ Việt Nam)" value={received} onChange={(event) => setReceived(event.target.value)} required />
      <TextField name="observed" type="datetime-local" label="Giờ phát hiện, nếu biết" />
      <TextField name="next" type="datetime-local" label="Hẹn cập nhật tiếp theo" defaultValue={nextUpdate} required />
    </DialogForm>
  </FormDialog>
}

export function ReportActionDialog({ ws, detail, onClose, onReload }: {
  ws: string; detail: ReportDetail; onClose: () => void; onReload: () => void
}) {
  const { report, work, availableWork } = detail
  const workOptions = availableWork.filter((row) => !work.some((linked) => linked.id === row.id))
  const canAssign = report.placeId && report.severity !== 'UNASSESSED'
  const actions: ChangeReport['action'][] = report.status === 'CLOSED' ? ['REOPEN'] : [
    ...(report.status === 'AWAITING_REPLY' ? ['CLOSE' as const] : ['VERIFY' as const]), 'NOTE', 'OFFER',
    'TAKE_OVER', ...(report.proposedOwnerId ? ['ACCEPT' as const] : []),
    ...(canAssign ? ['CREATE_WORK' as const] : []),
    ...(canAssign && workOptions.length ? ['LINK_WORK' as const] : []),
    ...(report.status !== 'RECEIVED' && report.status !== 'AWAITING_REPLY' && work.every((row) => ['DONE', 'NOT_APPLICABLE'].includes(row.status))
      ? ['READY_TO_REPLY' as const] : []),
  ]
  const [action, setAction] = useState(actions[0])
  const [actor, setActor] = useState<PersonOrPlace | null>(null)
  const [person, setPerson] = useState<PersonOrPlace | null>(null)
  const [room, setRoom] = useState<PersonOrPlace | null>(report.placeId ? { id: report.placeId, name: report.placeName ?? 'Phòng đã chọn' } : null)
  const [stay, setStay] = useState(report.occupancyId ?? '')
  const stays = useOccupanciesOfPerson(ws, action === 'VERIFY' && room && report.reporterId ? report.reporterId : '')
  const stayOptions = stays.items.filter((row) => row.placeId === room?.id && row.stage !== 'PLANNED' && row.stage !== 'CANCELLED')
  const client = useQueryClient()
  const save = useMutation<ReportDetail, ApiError, ChangeReport>({
    mutationFn: (body) => changeReport(ws, report.id, body),
    onSuccess: (data) => {
      client.setQueryData(['resident-report', ws, report.id], data)
      onClose()
    },
  })
  function submit(event: FormEvent<HTMLFormElement>) {
    const fields = formData(event)
    if (!fields || !actor) return
    save.mutate({ action, version: report.version, actorId: actor.id, note: fields.text('note'), nextUpdateAt: fields.instant('next'),
      placeId: action === 'VERIFY' ? room?.id : undefined, occupancyId: action === 'VERIFY' && stay ? stay : undefined,
      severity: (fields.text('severity') || undefined) as ChangeReport['severity'],
      personId: person?.id, workId: fields.text('work') || undefined, title: fields.text('title') || undefined,
      expectedResult: fields.text('result') || undefined, dueOn: fields.text('due') || undefined,
      replyOutcome: (fields.text('outcome') || undefined) as ChangeReport['replyOutcome'] })
  }
  return <FormDialog open title="Cập nhật phản ánh" onOpenChange={(open) => { if (!open && !save.isPending) onClose() }}>
    <DialogForm onSubmit={submit} onCancel={onClose} submitLabel={reportActions[action]} pending={save.isPending}
      disabled={!actor || ((action === 'OFFER' || action === 'CREATE_WORK') && !person)}
      errors={save.error && !save.error.isVersionConflict ? [save.error.detail] : []}
      conflict={save.error?.isVersionConflict ? { onReload, isReloading: false } : undefined}>
      <SelectField label="Thao tác" value={action} onChange={(event) => { setAction(event.target.value as ChangeReport['action']); setPerson(null) }}
        options={actions.map((value) => ({ value, label: reportActions[value] }))} />
      <PersonField ws={ws} label="Người thực hiện" value={actor} onChange={setActor} />
      {action === 'VERIFY' && <>
        <RoomField ws={ws} label="Phòng xác minh" value={room} onChange={(place) => { setRoom(place); setStay('') }} />
        {room && <div className="grid gap-2">
          <SelectField label="Lượt cư trú xác minh" value={stay} onChange={(event) => setStay(event.target.value)} options={[
            { value: '', label: 'Giữ thông tin lượt hiện có hoặc tiếp tục xác minh' },
            ...(stay && !stayOptions.some((row) => row.id === stay) ? [{ value: stay, label: 'Lượt đã liên kết' }] : []),
            ...stayOptions.map((row) => ({ value: row.id, label: `${row.placeName} · ${formatDate(row.startDate)}` })),
          ]} />
          {stays.hasMore && <Button type="button" size="sm" variant="outline" className="w-fit" onClick={stays.loadMore}>Tải thêm lượt cư trú</Button>}
        </div>}
        <SelectField name="severity" label="Mức ảnh hưởng" required defaultValue={report.severity} options={options(severityLabels)} />
      </>}
      {(action === 'OFFER' || action === 'CREATE_WORK') && <PersonField ws={ws}
        label={action === 'OFFER' ? 'Người nhận ca' : 'Người xử lý'} value={person} onChange={setPerson} />}
      {action === 'CREATE_WORK' && <>
        <TextField name="title" label="Tên việc" required maxLength={200} />
        <TextField name="due" type="date" label="Hạn xử lý" required />
        <TextareaField name="result" label="Kết quả cần kiểm tra" required maxLength={500} />
      </>}
      {action === 'LINK_WORK' && <SelectField name="work" label="Việc đang mở tại phòng" required
        options={workOptions.map((row) => ({ label: row.title, value: row.id }))} />}
      {action === 'CLOSE' && <SelectField name="outcome" label="Kết quả liên hệ" required
        options={[{ value: 'NOTIFIED', label: 'Đã thông báo' }, { value: 'UNREACHABLE', label: 'Không liên lạc được' }]} />}
      {action !== 'CLOSE' && <TextField name="next" type="datetime-local" label="Hẹn cập nhật mới, nếu đổi" />}
      <TextareaField name="note" label={action === 'CLOSE' ? 'Nội dung đã báo hoặc các lần liên hệ' : 'Ghi chú và căn cứ'} required maxLength={1000} />
    </DialogForm>
  </FormDialog>
}
