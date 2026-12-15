import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'

import type { ApiError } from '@/api'
import { CheckField } from '@/components/form/CheckField'
import { DialogForm } from '@/components/form/DialogForm'
import { FormDialog } from '@/components/form/FormDialog'
import { SelectField } from '@/components/form/SelectField'
import { TextField } from '@/components/form/TextField'
import { TextareaField } from '@/components/form/TextareaField'
import { todayInBusinessZone } from '@/lib/dates'

import { changeSuspension, createSuspension, type ChangeSuspension, type CreateSuspension, type Suspension, type SuspensionDetail } from './api'
import { PersonField, RoomField } from './fields'
import { formData, localInputTime, suspensionActions } from './values'

type PersonOrPlace = { id: string; name: string }

export function NewSuspensionDialog({ ws, room: initialRoom, reportId, onClose }: {
  ws: string; room: PersonOrPlace | null; reportId?: string; onClose: () => void
}) {
  const [room, setRoom] = useState(initialRoom)
  const [actor, setActor] = useState<PersonOrPlace | null>(null)
  const [owner, setOwner] = useState<PersonOrPlace | null>(null)
  const [temporary, setTemporary] = useState(false)
  const [starts, setStarts] = useState(todayInBusinessZone)
  const [review] = useState(() => localInputTime(new Date(Date.now() + 3_600_000)))
  const client = useQueryClient()
  const navigate = useNavigate()
  const save = useMutation<SuspensionDetail, ApiError, CreateSuspension>({
    mutationFn: (body) => createSuspension(ws, body),
    onSuccess: (data) => {
      client.setQueryData(['room-suspension', ws, data.suspension.id], data)
      navigate(`/w/${ws}/room-operations/suspensions/${data.suspension.id}`)
    },
  })
  function submit(event: FormEvent<HTMLFormElement>) {
    const fields = formData(event)
    if (!fields || !actor || !room) return
    save.mutate({ placeId: room.id, reportId, actorId: actor.id, ownerId: owner?.id ?? actor.id, temporary,
      reason: fields.text('reason'), startsOn: starts, expectedThrough: fields.text('through') || undefined, reviewAt: fields.instant('review')! })
  }
  return <FormDialog open title="Tạm ngưng xếp chỗ" onOpenChange={(open) => { if (!open && !save.isPending) onClose() }}>
    <DialogForm onSubmit={submit} onCancel={onClose} submitLabel={temporary ? 'Tạm chặn' : 'Xác nhận tạm ngưng'} pending={save.isPending}
      disabled={!room || !actor} errors={save.error ? [save.error.detail] : []}>
      {reportId && initialRoom ? <p className="text-sm">Phòng {initialRoom.name} · Từ phản ánh người ở</p>
        : <RoomField ws={ws} value={room} onChange={setRoom} />}
      <PersonField ws={ws} label="Người ra quyết định" value={actor} onChange={setActor} />
      <PersonField ws={ws} label="Người theo dõi, nếu khác" value={owner} onChange={setOwner} />
      <CheckField label="Tạm chặn ngay để xác minh" checked={temporary} onChange={(checked) => {
        setTemporary(checked)
        if (checked) setStarts(todayInBusinessZone())
      }} />
      <TextField name="starts" type="date" label="Ngày bắt đầu" min={todayInBusinessZone()} value={starts}
        onChange={(event) => setStarts(event.target.value)} readOnly={temporary} required />
      <TextField name="through" type="date" label="Ngày cuối dự kiến, nếu biết" min={starts} />
      <TextField name="review" type="datetime-local" label="Mốc xem lại (giờ Việt Nam)" defaultValue={review} required />
      <TextareaField name="reason" label="Lý do và điều kiện cần kiểm tra" maxLength={500} required />
    </DialogForm>
  </FormDialog>
}

export function SuspensionActionDialog({ ws, row, onClose, onReload }: {
  ws: string; row: Suspension; onClose: () => void; onReload: () => void
}) {
  const future = row.startsOn > todayInBusinessZone()
  const actions: ChangeSuspension['action'][] = row.state === 'TEMPORARY' ? ['CONFIRM', 'RESCHEDULE', 'CANCEL']
    : future ? ['RESCHEDULE', 'CANCEL'] : ['RESCHEDULE', 'RELEASE']
  const [action, setAction] = useState(actions[0])
  const [actor, setActor] = useState<PersonOrPlace | null>(null)
  const [owner, setOwner] = useState<PersonOrPlace | null>(null)
  const [review] = useState(() => localInputTime(row.reviewAt > new Date().toISOString() ? row.reviewAt : new Date(Date.now() + 3_600_000)))
  const modifiesDates = action === 'CONFIRM' || action === 'RESCHEDULE'
  const client = useQueryClient()
  const save = useMutation<SuspensionDetail, ApiError, ChangeSuspension>({
    mutationFn: (body) => changeSuspension(ws, row.id, body),
    onSuccess: (data) => {
      client.setQueryData(['room-suspension', ws, row.id], data)
      onClose()
    },
  })
  function submit(event: FormEvent<HTMLFormElement>) {
    const fields = formData(event)
    if (!fields || !actor) return
    save.mutate({ action, version: row.version, actorId: actor.id, note: fields.text('note'), ownerId: owner?.id,
      expectedThrough: fields.text('through') || undefined, reviewAt: fields.instant('review') })
  }
  return <FormDialog open title="Cập nhật tạm ngưng xếp chỗ" onOpenChange={(open) => { if (!open && !save.isPending) onClose() }}>
    <DialogForm onSubmit={submit} onCancel={onClose} submitLabel={suspensionActions[action]} pending={save.isPending} disabled={!actor}
      errors={save.error && !save.error.isVersionConflict ? [save.error.detail] : []}
      conflict={save.error?.isVersionConflict ? { onReload, isReloading: false } : undefined}>
      <SelectField label="Quyết định" value={action} onChange={(event) => setAction(event.target.value as ChangeSuspension['action'])}
        options={actions.map((value) => ({ value, label: suspensionActions[value] }))} />
      <PersonField ws={ws} label="Người ra quyết định" value={actor} onChange={setActor} />
      {modifiesDates && <>
        <PersonField ws={ws} label="Đổi người theo dõi, nếu cần" value={owner} onChange={setOwner} />
        <TextField name="through" type="date" label="Ngày cuối dự kiến, nếu biết" defaultValue={row.expectedThrough ?? ''}
          min={row.startsOn > todayInBusinessZone() ? row.startsOn : todayInBusinessZone()} />
        <TextField name="review" type="datetime-local" label="Mốc xem lại (giờ Việt Nam)" defaultValue={review} required />
      </>}
      <TextareaField name="note" label={action === 'RELEASE' ? 'Kết quả kiểm tra để mở lại' : 'Lý do và căn cứ'} maxLength={1000} required />
    </DialogForm>
  </FormDialog>
}
