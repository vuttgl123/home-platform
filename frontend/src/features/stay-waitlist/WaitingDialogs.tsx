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
import { usePlaceTypes } from '@/features/catalog'
import { formData, localInputTime, PersonField, RoomField } from '@/features/room-operations'
import { randomRequestId } from '@/lib/ids'

import { changeWaitingNeed, createWaitingNeed, type WaitingChange, type WaitingCriteria, type WaitingDetails, type WaitingIntake } from './api'
import { actions, channels, useWaitingClock } from './labels'

export type Selection = { id: string; name: string }
const future = () => localInputTime(new Date(Date.now() + 3_600_000))
const channelOptions = Object.entries(channels).map(([value, label]) => ({ value, label }))

export function WaitingIntakeDialog({ ws, initialRoot, initialStart, initialEnd, initialType, onClose }: {
  ws: string; initialRoot: Selection | null; initialStart?: string; initialEnd?: string; initialType?: string; onClose: () => void
}) {
  const [root, setRoot] = useState(initialRoot)
  const [person, setPerson] = useState<Selection | null>(null)
  const [owner, setOwner] = useState<Selection | null>(null)
  const [reviewAt] = useState(future)
  const [requestKey] = useState(randomRequestId)
  const client = useQueryClient()
  const navigate = useNavigate()
  const save = useMutation<WaitingDetails, ApiError, WaitingIntake>({
    mutationFn: (body) => createWaitingNeed(ws, body),
    onSuccess: (data) => {
      client.setQueryData(['waiting-need', ws, data.entry.need.id], data)
      navigate(`/w/${ws}/stay-waitlist/${data.entry.need.id}`)
    },
  })
  function submit(event: FormEvent<HTMLFormElement>) {
    const values = formData(event)
    if (!values || !person || !owner) return
    save.mutate({ requestKey, personId: person.id, ownerId: owner.id, criteria: criteriaFrom(values, root), note: values.text('note') })
  }
  return <FormDialog open title="Ghi nhu cầu chờ xếp chỗ" onOpenChange={(open) => { if (!open && !save.isPending) onClose() }}>
    <DialogForm onSubmit={submit} onCancel={onClose} submitLabel="Ghi nhu cầu" disabled={!person || !owner} pending={save.isPending}
      errors={save.error ? [save.error.detail] : []}>
      <PersonField ws={ws} label="Người cần chỗ" value={person} onChange={setPerson} />
      <PersonField ws={ws} label="Người theo dõi" value={owner} onChange={setOwner} />
      <CriteriaFields ws={ws} root={root} onRoot={setRoot} defaults={{ startsOn: initialStart, endsOn: initialEnd, placeTypeId: initialType }} reviewAt={reviewAt} />
      <TextareaField name="note" label="Nội dung tiếp nhận và lý do đang chờ" required maxLength={1000} />
    </DialogForm>
  </FormDialog>
}

export function WaitingActionDialog({ ws, detail, initialAction, initialRoom, onClose, onReload }: {
  ws: string; detail: WaitingDetails; initialAction: WaitingChange['action']; initialRoom?: Selection | null; onClose: () => void; onReload: () => void
}) {
  const { need, activeOffer } = detail.entry
  const [action, setAction] = useState(initialAction)
  const [actor, setActor] = useState<Selection | null>(null)
  const [owner, setOwner] = useState<Selection | null>(null)
  const [room, setRoom] = useState<Selection | null>(initialRoom ?? null)
  const [area, setArea] = useState<Selection | null>(need.criteria.rootPlaceId ? { id: need.criteria.rootPlaceId, name: need.rootPlaceName ?? 'Khu vực đã chọn' } : null)
  const [checkedCapacity, setCheckedCapacity] = useState(false)
  const [checkedConditions, setCheckedConditions] = useState(false)
  const now = useWaitingClock()
  const [newTime] = useState(future)
  const [offerTime] = useState(() => {
    const next = future()
    return need.criteria.startsOn && next.slice(0, 10) > need.criteria.startsOn ? `${need.criteria.startsOn}T23:59` : next
  })
  const client = useQueryClient()
  const save = useMutation<WaitingDetails, ApiError, WaitingChange>({
    mutationFn: (body) => changeWaitingNeed(ws, need.id, body),
    onSuccess: (data) => {
      client.setQueryData(['waiting-need', ws, need.id], data)
      onClose()
    },
  })
  const lateOffer = activeOffer ? undefined : detail.offers.find((offer) => offer.outcome === 'EXPIRED')
  const available = actionOptions(detail, now)
  const actionLabel = action === 'ACCEPT' && lateOffer ? 'Ghi phản hồi đến muộn' : actions[action]
  function submit(event: FormEvent<HTMLFormElement>) {
    const values = formData(event)
    if (!values || !actor) return
    save.mutate({ action, version: need.version, actorId: actor.id, note: values.text('note'),
      criteria: action === 'EDIT' || action === 'REOPEN' ? criteriaFrom(values, area) : undefined,
      ownerId: action === 'HAND_OFF' ? owner?.id : undefined,
      placeId: action === 'OFFER' ? room?.id : undefined,
      offerId: action === 'ACCEPT' ? (activeOffer ?? lateOffer)?.id : activeOffer?.id,
      channel: (values.text('offerChannel') || undefined) as WaitingChange['channel'], deadlineAt: values.instant('deadline'),
      reviewAt: values.instant('review'), respondedAt: values.instant('response'), checkedCapacity, checkedConditions,
      exceptionReason: values.text('exception') || undefined })
  }
  return <FormDialog open title="Cập nhật nhu cầu chờ" onOpenChange={(open) => { if (!open && !save.isPending) onClose() }}>
    <DialogForm onSubmit={submit} onCancel={onClose} submitLabel={actionLabel} pending={save.isPending}
      disabled={!actor || (action === 'OFFER' && !room) || (action === 'HAND_OFF' && !owner)}
      errors={save.error && !save.error.isVersionConflict ? [save.error.detail] : []}
      conflict={save.error?.isVersionConflict ? { onReload, isReloading: false } : undefined}>
      <SelectField label="Thao tác" value={action} onChange={(event) => setAction(event.target.value as WaitingChange['action'])}
        options={available.map((value) => ({ value, label: value === 'ACCEPT' && lateOffer ? 'Ghi phản hồi đến muộn' : actions[value] }))} />
      <PersonField ws={ws} label="Người thực hiện" value={actor} onChange={setActor} />
      {(action === 'EDIT' || action === 'REOPEN') && <CriteriaFields ws={ws} root={area} onRoot={setArea} defaults={need.criteria}
        reviewAt={need.criteria.reviewAt && Date.parse(need.criteria.reviewAt) > now ? localInputTime(need.criteria.reviewAt) : newTime} />}
      {action === 'CONTACT' && <TextField name="review" type="datetime-local" label="Mốc liên hệ mới, nếu đổi" />}
      {action === 'HAND_OFF' && <PersonField ws={ws} label="Người nhận ca" value={owner} onChange={setOwner} />}
      {action === 'OFFER' && <>
        <RoomField ws={ws} value={room} onChange={setRoom} />
        <SelectField name="offerChannel" label="Kênh gửi đề nghị" required defaultValue={need.criteria.channel ?? 'PHONE'} options={channelOptions} />
        <TextField name="deadline" type="datetime-local" label="Hạn phản hồi (giờ Việt Nam)" defaultValue={offerTime} required />
        {need.criteria.requiredNote && <CheckField label="Đã kiểm tra các điều kiện bắt buộc" checked={checkedConditions} onChange={setCheckedConditions} />}
        <TextField name="exception" label="Căn cứ ưu tiên ngoại lệ hoặc đề nghị lại, nếu có" maxLength={500} />
      </>}
      {(action === 'OFFER' || action === 'BOOK') && <CheckField label="Đã kiểm tra sức chứa thực tế nếu phòng chưa đặt sức chứa"
        checked={checkedCapacity} onChange={setCheckedCapacity} />}
      {(action === 'ACCEPT' || action === 'DECLINE') && <TextField name="response" type="datetime-local" label="Giờ người ở phản hồi, nếu ghi muộn" />}
      <TextareaField name="note" label="Nội dung và căn cứ" maxLength={1000} required />
    </DialogForm>
  </FormDialog>
}

function actionOptions({ entry: { need, activeOffer }, offers }: WaitingDetails, now: number): WaitingChange['action'][] {
  if (need.status === 'PLACED' || need.status === 'CANCELLED' || need.status === 'NO_NEED') return ['REOPEN']
  const shared: WaitingChange['action'][] = ['CONTACT', 'HAND_OFF', ...(need.proposedOwnerId ? ['TAKE_OVER' as const] : []), 'CANCEL', 'NO_NEED']
  if (need.status === 'OFFERED') return [...(activeOffer?.outcome === 'ACCEPTED' ? ['BOOK' as const] : ['ACCEPT' as const, 'DECLINE' as const,
    ...(activeOffer && Date.parse(activeOffer.deadlineAt) <= now ? ['EXPIRE' as const] : [])]), 'WITHDRAW', ...shared]
  const late = offers.some((offer) => offer.outcome === 'EXPIRED')
  return [...(need.status === 'WAITING' ? ['OFFER' as const] : []), 'EDIT', ...(late ? ['ACCEPT' as const] : []), ...shared]
}

function CriteriaFields({ ws, defaults, root, onRoot, reviewAt }: {
  ws: string; defaults: Partial<WaitingCriteria>; root: Selection | null; onRoot: (room: Selection | null) => void; reviewAt: string
}) {
  const types = usePlaceTypes(ws)
  const [type, setType] = useState(defaults.placeTypeId ?? '')
  return <>
    <div className="grid gap-3 sm:grid-cols-2">
      <TextField name="starts" type="date" label="Ngày cần nhận" defaultValue={defaults.startsOn ?? ''} />
      <TextField name="ends" type="date" label="Ngày ở cuối" defaultValue={defaults.endsOn ?? ''} />
    </div>
    <RoomField ws={ws} label="Giới hạn khu vực hoặc phòng" value={root} onChange={onRoot} />
    <SelectField name="type" label="Loại phòng cần" value={type} onChange={(event) => setType(event.target.value)} options={[
      { value: '', label: 'Mọi loại phòng' }, ...(types.data ?? []).map((type) => ({ value: type.id, label: type.name })),
    ]} />
    <TextareaField name="required" label="Điều kiện bắt buộc" defaultValue={defaults.requiredNote ?? ''} maxLength={500} />
    <TextareaField name="preferred" label="Mong muốn ưu tiên" defaultValue={defaults.preferredNote ?? ''} maxLength={500} />
    <SelectField name="channel" label="Kênh liên hệ" defaultValue={defaults.channel ?? ''}
      options={[{ value: '', label: 'Chờ xác minh kênh liên hệ' }, ...channelOptions]} />
    <TextField name="review" type="datetime-local" label="Mốc liên hệ lại (giờ Việt Nam)" defaultValue={reviewAt} required />
  </>
}

function criteriaFrom(values: NonNullable<ReturnType<typeof formData>>, root: Selection | null): WaitingCriteria {
  return { startsOn: values.text('starts') || undefined, endsOn: values.text('ends') || undefined, rootPlaceId: root?.id,
    placeTypeId: values.text('type') || undefined, requiredNote: values.text('required') || undefined, preferredNote: values.text('preferred') || undefined,
    channel: (values.text('channel') || undefined) as WaitingCriteria['channel'], reviewAt: values.instant('review')! }
}
