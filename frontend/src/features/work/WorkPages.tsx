import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ClipboardListIcon, PlusIcon } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router'

import { refreshAfterWrites, useCursorList, type ApiError } from '@/api'
import { ButtonLink } from '@/components/common/ButtonLink'
import { CursorListView } from '@/components/data/CursorListView'
import { QueryListView } from '@/components/data/QueryListView'
import { RowList } from '@/components/data/RowList'
import { ToneBadge } from '@/components/data/ToneBadge'
import { EmptyState } from '@/components/feedback/EmptyState'
import { CheckField } from '@/components/form/CheckField'
import { DialogForm } from '@/components/form/DialogForm'
import { FormDialog } from '@/components/form/FormDialog'
import { SelectField } from '@/components/form/SelectField'
import { TextareaField } from '@/components/form/TextareaField'
import { TextField } from '@/components/form/TextField'
import { InfoCard, InfoList } from '@/components/page/InfoCard'
import { PageHeader } from '@/components/page/PageHeader'
import { RecordView } from '@/components/page/RecordView'
import { Section } from '@/components/page/Section'
import { Stack } from '@/components/page/Stack'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { toast } from '@/components/ui/toast'
import type { PersonSummary } from '@/features/people'
import { PlaceField, type PlaceSearchResult } from '@/features/places'
import { formatDate, formatDateTime } from '@/lib/format'
import { isId } from '@/lib/ids'

import { changeWork, createWork, getWork, listWork, workHistory, type SubjectType, type WorkAction, type WorkEvent, type WorkStatus, type WorkView } from './api'
import { WorkItemField, WorkPersonField } from './WorkFields'
import { WorkResponsibilities } from './WorkResponsibilities'

const STATUS: Record<WorkStatus, string> = { OPEN: 'Cần làm', IN_PROGRESS: 'Đang xử lý', VERIFY: 'Chờ xác nhận', DONE: 'Đã xong', NOT_APPLICABLE: 'Không còn áp dụng' }
const ACTION: Record<WorkAction, string> = {
  START: 'Bắt đầu xử lý', NOTE: 'Ghi tiến độ', ASSIGN: 'Phân công', OFFER: 'Đề nghị chuyển giao', ACCEPT: 'Tiếp nhận',
  RESCHEDULE: 'Đổi hạn', SNOOZE: 'Hoãn nhắc', BLOCK: 'Đánh dấu cản bàn giao', SUBMIT: 'Gửi xác nhận', COMPLETE: 'Xác nhận hoàn tất',
  DISMISS: 'Không còn áp dụng', REOPEN: 'Mở lại',
}
const EVENTS: Record<string, string> = {
  ...ACTION, CREATED: 'Tạo việc', GENERATED: 'Phát sinh từ hồ sơ', SOURCE_DUE_CHANGED: 'Đổi hạn theo hồ sơ',
  SOURCE_COMPLETED: 'Hoàn tất theo hồ sơ', SOURCE_ENDED: 'Hồ sơ không còn phát sinh việc', CYCLE: 'Đến kỳ mới',
  INVENTORY_EVIDENCE: 'Bổ sung bằng chứng kiểm kê', LINKED: 'Theo dõi cùng việc liên quan',
  SOURCE_REOPENED: 'Phát sinh lại từ hồ sơ',
}
const SUBJECT_PATH: Record<SubjectType, string> = { PLACE: 'places', ITEM: 'items', PERSON: 'people', STAY: 'stays' }
const SUBJECT_LABEL: Record<SubjectType, string> = { PLACE: 'Địa điểm', ITEM: 'Món đồ', PERSON: 'Người', STAY: 'Lượt ở' }
const positive = (value: string) => value ? Number(value) : undefined
const blocksHandover = (row: WorkView) => Boolean(row.work.blockingPrepId || row.work.sourceKey?.startsWith('PLACE_PREP:'))

export function WorkPage() {
  const { workspaceId: ws = '' } = useParams()
  const [params, setParams] = useSearchParams()
  const status = params.get('status') as WorkStatus | null
  const source = params.get('source') ?? undefined
  const [person, setPerson] = useState<PersonSummary | null>(null)
  const [personOpen, setPersonOpen] = useState(false)
  const [creating, setCreating] = useState(false)
  const [assigning, setAssigning] = useState(false)
  const filter = { status: status && Object.hasOwn(STATUS, status) ? status : undefined, source,
    attention: params.get('attention') === 'true', includeClosed: params.get('closed') === 'true' || source != null, personId: person?.id }
  const list = useCursorList({ queryKey: ['work-items', ws, filter], fetchPage: (cursor) => listWork(ws, filter, cursor), meta: { refreshAfterWrites: true } })
  function update(key: string, value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }
  return (
    <Stack>
      <PageHeader title="Theo dõi việc" description="Phân công, xử lý và xác nhận kết quả của từng việc."
        actions={<><ButtonLink to={`/w/${ws}/todos`} variant="outline">Nhắc theo hồ sơ</ButtonLink>
          <Button variant="outline" onClick={() => setAssigning(true)}>Phân công theo địa điểm</Button>
          <Button onClick={() => setCreating(true)}><PlusIcon aria-hidden /> Tạo việc</Button></>} />
      <div className="flex flex-wrap items-end gap-3">
        <SelectField label="Trạng thái" value={filter.status ?? ''} options={[{ value: '', label: 'Mọi trạng thái' }, ...Object.entries(STATUS).map(([value, label]) => ({ value, label }))]}
          onChange={(event) => update('status', event.target.value)} />
        <Button type="button" variant={filter.attention ? 'default' : 'outline'} aria-pressed={filter.attention} onClick={() => update('attention', filter.attention ? '' : 'true')}>Cần chú ý</Button>
        <Button type="button" variant="outline" aria-pressed={filter.includeClosed} onClick={() => update('closed', params.get('closed') === 'true' ? '' : 'true')}>Kể cả đã đóng</Button>
        <Button type="button" variant="outline" onClick={() => setPersonOpen(!personOpen)}>{person?.fullName ?? 'Lọc theo người'}</Button>
        {source && <Button type="button" variant="ghost" onClick={() => update('source', '')}>Bỏ lọc hồ sơ</Button>}
      </div>
      {personOpen && <WorkPersonField ws={ws} label="Người tham gia" value={person} onChange={setPerson} />}
      <CursorListView list={list} empty={<EmptyState icon={ClipboardListIcon} title="Không có việc nào khớp bộ lọc" />}>
        {(rows) => <RowList>{rows.map((row) => <li key={row.work.id} className="flex flex-wrap items-start justify-between gap-3 px-4 py-3">
          <div className="min-w-0 space-y-1 text-sm"><Link className="font-medium hover:underline" to={`/w/${ws}/work/${row.work.id}`}>{row.work.title}</Link>
            <p className="text-muted-foreground">{row.assigneeName ?? 'Chưa phân công'} · Hạn {formatDate(row.work.dueOn)}</p></div><WorkBadges row={row} />
        </li>)}</RowList>}
      </CursorListView>
      {creating && <CreateDialog ws={ws} onClose={() => setCreating(false)} />}
      {assigning && <WorkResponsibilities ws={ws} onClose={() => setAssigning(false)} />}
    </Stack>
  )
}

function WorkBadges({ row }: { row: WorkView }) {
  return <div className="flex flex-wrap gap-1.5">
    <ToneBadge tone={row.work.status === 'DONE' ? 'success' : 'neutral'}>{STATUS[row.work.status]}</ToneBadge>
    {blocksHandover(row) && row.work.status !== 'DONE' && row.work.status !== 'NOT_APPLICABLE' && <ToneBadge tone="danger">Cản bàn giao</ToneBadge>}
    {row.overdue && <ToneBadge tone="warning">Quá hạn</ToneBadge>}
    {row.dueToday && <ToneBadge tone="warning">Đến hạn hôm nay</ToneBadge>}
    {row.snoozed && row.work.remindOn && <ToneBadge tone="info">Hoãn tới {formatDate(row.work.remindOn)}</ToneBadge>}
    {row.proposedAssigneeName && <ToneBadge tone="info">Chờ {row.proposedAssigneeName} tiếp nhận</ToneBadge>}
  </div>
}

function CreateDialog({ ws, onClose }: { ws: string; onClose: () => void }) {
  const navigate = useNavigate()
  const client = useQueryClient()
  const [type, setType] = useState<SubjectType>('PLACE')
  const [person, setPerson] = useState<PersonSummary | null>(null)
  const [manager, setManager] = useState<PersonSummary | null>(null)
  const [subjectPerson, setSubjectPerson] = useState<PersonSummary | null>(null)
  const [place, setPlace] = useState<PlaceSearchResult | null>(null)
  const [itemId, setItemId] = useState<string | null>(null)
  const [error, setError] = useState('')
  const create = useMutation({ mutationFn: (form: Parameters<typeof createWork>[1]) => createWork(ws, form), onSuccess: (row) => {
    refreshAfterWrites(client); toast.add({ title: 'Đã tạo việc', type: 'success' }); void navigate(`/w/${ws}/work/${row.work.id}`)
  } })
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const value = (key: string) => String(form.get(key) ?? '').trim()
    const subjectId = type === 'PLACE' ? place?.id : type === 'ITEM' ? itemId : type === 'PERSON' ? subjectPerson?.id : value('stay')
    if (!isId(subjectId) || !person || !value('title') || !value('expected') || !value('due')) {
      setError('Nhập tên việc, hồ sơ, người phụ trách, hạn và kết quả mong đợi.'); return
    }
    setError('')
    create.mutate({ title: value('title'), subjectType: type, subjectId, assigneeId: person.id, coordinatorId: manager?.id,
      expectedResult: value('expected'), dueOn: value('due'), repeatDays: positive(value('repeat')), cycleDays: positive(value('cycle')) })
  }
  return <FormDialog open onOpenChange={(open) => !open && onClose()} title="Tạo việc">
    <DialogForm onSubmit={submit} onCancel={onClose} submitLabel="Tạo việc" pending={create.isPending} errors={[error, (create.error as ApiError | null)?.detail ?? ''].filter(Boolean)}>
      <TextField name="title" label="Tên việc" required maxLength={200} />
      <SelectField label="Loại hồ sơ" value={type} options={Object.entries(SUBJECT_LABEL).map(([value, label]) => ({ value, label }))} onChange={(event) => setType(event.target.value as SubjectType)} />
      {type === 'PLACE' && <PlaceField ws={ws} label="Địa điểm" searchLabel="Tìm địa điểm" value={place} onChange={setPlace} required />}
      {type === 'PERSON' && <WorkPersonField ws={ws} label="Người liên quan" value={subjectPerson} onChange={setSubjectPerson} />}
      {type === 'ITEM' && <WorkItemField ws={ws} value={itemId} onChange={setItemId} />}
      {type === 'STAY' && <TextField name="stay" label="ID lượt ở" description="Số cuối trong đường dẫn của trang lượt ở" required />}
      <WorkPersonField ws={ws} label="Người phụ trách" value={person} onChange={setPerson} />
      <WorkPersonField ws={ws} label="Người điều phối" value={manager} onChange={setManager} />
      <TextField name="due" label="Hạn xử lý" type="date" required />
      <TextareaField name="expected" label="Kết quả mong đợi" maxLength={500} required rows={2} />
      <div className="grid gap-3 sm:grid-cols-2">
        <TextField name="repeat" label="Nhắc lại sau (ngày)" type="number" min={1} max={366} />
        <TextField name="cycle" label="Tạo việc kỳ mới sau (ngày)" type="number" min={1} max={366} />
      </div>
    </DialogForm>
  </FormDialog>
}

export function WorkDetailPage() {
  const { workspaceId: ws = '', id } = useParams()
  const query = useQuery<WorkView, ApiError>({ queryKey: ['work-items', ws, id], queryFn: () => getWork(ws, id!), enabled: isId(id), meta: { refreshAfterWrites: true } })
  return <RecordView id={id} query={query} notFound={{ description: 'Việc không tồn tại trong không gian này.', homeHref: `/w/${ws}/work` }}>
    {(row) => <WorkDetail ws={ws} row={row} />}
  </RecordView>
}

function WorkDetail({ ws, row }: { ws: string; row: WorkView }) {
  const [action, setAction] = useState<WorkAction | null>(null)
  const work = row.work
  const history = useQuery<WorkEvent[], ApiError>({ queryKey: ['work-items', ws, work.id, 'events'], queryFn: () => workHistory(ws, work.id), meta: { refreshAfterWrites: true } })
  const closed = work.status === 'DONE' || work.status === 'NOT_APPLICABLE'
  const source = work.sourceKey?.split(':')[0]
  const stayHandover = source === 'ARRIVAL' || source === 'MOVE_OUT'
  const actions: WorkAction[] = closed ? ['REOPEN'] : ['START', 'NOTE', 'ASSIGN', 'OFFER', 'RESCHEDULE', 'SNOOZE', 'BLOCK', 'SUBMIT', 'COMPLETE', 'DISMISS']
  if (!closed && work.proposedAssigneeId) actions.push('ACCEPT')
  const available = actions.filter((entry) => !(entry === 'COMPLETE' && stayHandover)
    && !(entry === 'RESCHEDULE' && (stayHandover || source === 'DOCUMENT'))
    && !(entry === 'SNOOZE' && (source === 'MOVE_OUT' || blocksHandover(row) || row.overdue))
    && !(entry === 'BLOCK' && (work.blockingPrepId || source === 'PLACE_PREP')))
  return <Stack>
    <PageHeader title={work.title} actions={<ButtonLink to={`/w/${ws}/work`} variant="outline">Danh sách việc</ButtonLink>} />
    <WorkBadges row={row} />
    <InfoCard title="Chi tiết việc"><InfoList rows={[
      { label: 'Hồ sơ', value: <Link className="text-primary hover:underline" to={`/w/${ws}/${SUBJECT_PATH[work.subjectType]}/${work.subjectId}${source === 'HANDOVER_ISSUE' ? '#bien-ban' : ''}`}>{SUBJECT_LABEL[work.subjectType]}</Link> },
      { label: 'Người phụ trách', value: row.assigneeName }, { label: 'Người điều phối', value: row.coordinatorName },
      { label: 'Hạn', value: formatDate(work.dueOn) }, { label: 'Kết quả mong đợi', value: work.expectedResult },
      { label: 'Bước kế tiếp', value: work.nextStep }, { label: 'Kết quả thực tế', value: work.result },
      { label: 'Ngày xử lý', value: work.resolvedOn ? formatDate(work.resolvedOn) : null },
    ]} /></InfoCard>
    <Section title="Thao tác"><div className="flex flex-wrap gap-2">
      {available.map((value) => <Button key={value} type="button" variant={value === 'COMPLETE' || value === 'ACCEPT' ? 'default' : 'outline'} onClick={() => setAction(value)}>{ACTION[value]}</Button>)}
    </div></Section>
    <Section title="Lịch sử"><QueryListView query={history} empty="Chưa có lịch sử.">
      {(rows) => <RowList>{rows.map((event) => <li key={event.id} className="space-y-1 px-4 py-3 text-sm">
        <p className="font-medium">{EVENTS[event.action] ?? event.action} <span className="font-normal text-muted-foreground">· {formatDateTime(event.createdAt)}</span></p>
        <p>{event.reason}</p>
        {event.previousDueOn && event.dueOn && event.previousDueOn !== event.dueOn && <p className="text-muted-foreground">Hạn {formatDate(event.previousDueOn)} → {formatDate(event.dueOn)}</p>}
        {event.observedOn && <p className="text-muted-foreground">Ngày ghi nhận {formatDate(event.observedOn)}</p>}
        {event.inventoryId && <Link className="text-primary hover:underline" to={`/w/${ws}/inventories/${event.inventoryId}`}>Xem đợt kiểm kê</Link>}
      </li>)}</RowList>}
    </QueryListView></Section>
    {action && <ActionDialog key={action} ws={ws} row={row} action={action} onClose={() => setAction(null)} />}
  </Stack>
}

function ActionDialog({ ws, row, action, onClose }: { ws: string; row: WorkView; action: WorkAction; onClose: () => void }) {
  const client = useQueryClient()
  const [person, setPerson] = useState<PersonSummary | null>(null)
  const [actor, setActor] = useState<PersonSummary | null>(null)
  const [place, setPlace] = useState<PlaceSearchResult | null>(null)
  const [relinquish, setRelinquish] = useState(false)
  const [error, setError] = useState('')
  const assignee = action === 'ASSIGN' || action === 'OFFER'
  const actorVisible = assignee || action === 'COMPLETE' || action === 'ACCEPT'
  const needsStep = action === 'START' || action === 'SNOOZE'
  const save = useMutation({ mutationFn: (body: Parameters<typeof changeWork>[2]) => changeWork(ws, row.work.id, body), onSuccess: (result) => {
    client.setQueryData(['work-items', ws, row.work.id], result); refreshAfterWrites(client); onClose()
  } })
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const value = (key: string) => String(form.get(key) ?? '').trim() || undefined
    const reason = value('reason')
    if (!reason || (assignee && !person) || (needsStep && !value('step')) || (action === 'ACCEPT' && !actor)) {
      setError('Nhập lý do và điền các mục cần thiết.'); return
    }
    setError('')
    save.mutate({ action, version: row.work.version, reason, nextStep: value('step'), dueOn: value('due'),
      remindOn: value('remind'), observedOn: value('observed'), assigneeId: person?.id, actorId: actor?.id,
      placeId: place?.id, prepId: value('prep'), relinquish })
  }
  const apiError = save.error as ApiError | null
  return <FormDialog open onOpenChange={(open) => !open && onClose()} title={ACTION[action]}>
    <DialogForm onSubmit={submit} onCancel={onClose} submitLabel={ACTION[action]} pending={save.isPending}
      errors={[error, apiError?.detail ?? ''].filter(Boolean)} conflict={apiError?.isVersionConflict ? { onReload: () => { refreshAfterWrites(client); onClose() }, isReloading: false } : null}>
      {assignee && <WorkPersonField ws={ws} label="Người nhận việc" value={person} onChange={setPerson} />}
      {actorVisible && <WorkPersonField ws={ws} label={assignee ? 'Người điều phối' : action === 'ACCEPT' ? 'Người tiếp nhận' : 'Người xác nhận'} value={actor} onChange={setActor} />}
      {action === 'OFFER' && <CheckField label="Người điều phối giữ việc tạm thời" checked={relinquish} onChange={setRelinquish} />}
      {action === 'RESCHEDULE' && <TextField name="due" label="Hạn mới" type="date" defaultValue={row.work.dueOn} required />}
      {action === 'SNOOZE' && <TextField name="remind" label="Nhắc lại ngày" type="date" max={row.work.dueOn} required />}
      {action === 'BLOCK' && <><PlaceField ws={ws} label="Địa điểm cần chuẩn bị" searchLabel="Tìm địa điểm cần chuẩn bị" value={place} onChange={setPlace} />
        <TextField name="prep" label="ID điều kiện có sẵn" description="Bỏ trống để ghi một điều kiện chuẩn bị mới" /></>}
      {(action === 'SUBMIT' || action === 'COMPLETE') && <TextField name="observed" label="Ngày xử lý thực tế" type="date" />}
      <TextareaField name="reason" label={action === 'SUBMIT' || action === 'COMPLETE' ? 'Kết quả và căn cứ' : 'Lý do hoặc ghi chú'} required maxLength={500} rows={3} />
      {(needsStep || action === 'NOTE') && <TextareaField name="step" label="Bước kế tiếp" required={needsStep} maxLength={500} rows={2} />}
      {action === 'ACCEPT' && row.proposedAssigneeName && <Card className="p-3 text-sm">Đang chờ {row.proposedAssigneeName} tiếp nhận.</Card>}
    </DialogForm>
  </FormDialog>
}
