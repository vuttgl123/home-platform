import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowRightLeftIcon, BanIcon, BellOffIcon, CalendarClockIcon, CircleCheckIcon, ClipboardListIcon, HandshakeIcon,
  ListChecksIcon, MessageSquareIcon, PlayIcon, PlusIcon, RotateCcwIcon, SendIcon, ShieldAlertIcon, UserRoundIcon, UsersIcon } from 'lucide-react'
import { lazy, Suspense, useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router'

import { refreshAfterWrites, useCursorList, type ApiError } from '@/api'
import { ActionMenu } from '@/components/common/ActionMenu'
import { ButtonLink } from '@/components/common/ButtonLink'
import { CursorListView } from '@/components/data/CursorListView'
import { FilterBar } from '@/components/data/FilterBar'
import { MetadataList } from '@/components/data/MetadataList'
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
import { usePerson, type PersonSummary } from '@/features/people'
import { PlaceField, type PlaceSearchResult } from '@/features/places'
import { useDebouncedValue } from '@/hooks/use-debounced-value'
import { formatDate, formatDateTime } from '@/lib/format'
import { isId } from '@/lib/ids'
import { operationReturn, useOperationAnchor, useOperationReturn, useScheduleReturn } from '@/lib/operation-navigation'

import { changeWork, createWork, getWork, listWork, workHistory, type SubjectType, type WorkAction, type WorkEvent, type WorkFilter, type WorkFocus, type WorkRole, type WorkStatus, type WorkView } from './api'
import { useOutsourcedRepair } from './outsourcedRepairApi'
import { useRepairWarranty } from './repairWarrantyApi'
import { blocksHandover, workTitle, WORK_STATUS } from './presentation'
import { WorkItemField, WorkPersonField, WorkPlaceFilter, WorkPrepField, WorkStayField } from './WorkFields'
import { WorkResponsibilities } from './WorkResponsibilities'

const WorkCostPanel = lazy(async () => ({ default: (await import('./WorkCostPanel')).WorkCostPanel }))
const OutsourcedRepairPanel = lazy(async () => ({ default: (await import('./OutsourcedRepairPanel')).OutsourcedRepairPanel }))
const RepairWarrantyPanel = lazy(async () => ({ default: (await import('./RepairWarrantyPanel')).RepairWarrantyPanel }))

const ACTION: Record<WorkAction, string> = {
  START: 'Bắt đầu xử lý', NOTE: 'Ghi tiến độ', ASSIGN: 'Phân công', OFFER: 'Đề nghị chuyển giao', ACCEPT: 'Tiếp nhận',
  RESCHEDULE: 'Đổi hạn', SNOOZE: 'Hoãn nhắc', BLOCK: 'Đánh dấu cản bàn giao', SUBMIT: 'Gửi xác nhận', COMPLETE: 'Xác nhận hoàn tất',
  DISMISS: 'Không còn áp dụng', REOPEN: 'Mở lại',
}
const ACTION_ICONS = {
  START: PlayIcon, NOTE: MessageSquareIcon, ASSIGN: UserRoundIcon, OFFER: ArrowRightLeftIcon, ACCEPT: HandshakeIcon,
  RESCHEDULE: CalendarClockIcon, SNOOZE: BellOffIcon, BLOCK: ShieldAlertIcon, SUBMIT: SendIcon,
  COMPLETE: CircleCheckIcon, DISMISS: BanIcon, REOPEN: RotateCcwIcon,
} satisfies Record<WorkAction, typeof PlayIcon>
const ACTION_GROUPS: WorkAction[][] = [
  ['NOTE'], ['ASSIGN', 'OFFER', 'RESCHEDULE', 'SNOOZE', 'BLOCK'], ['START', 'SUBMIT', 'COMPLETE'], ['DISMISS'],
]
const EVENTS: Record<string, string> = {
  ...ACTION, CREATED: 'Tạo việc', GENERATED: 'Phát sinh từ hồ sơ', SOURCE_DUE_CHANGED: 'Đổi hạn theo hồ sơ',
  SOURCE_COMPLETED: 'Hoàn tất theo hồ sơ', SOURCE_ENDED: 'Hồ sơ không còn phát sinh việc', CYCLE: 'Đến kỳ mới',
  INVENTORY_EVIDENCE: 'Bổ sung bằng chứng kiểm kê', LINKED: 'Theo dõi cùng việc liên quan',
  SOURCE_REOPENED: 'Phát sinh lại từ hồ sơ',
}
const SUBJECT_PATH: Record<SubjectType, string> = { PLACE: 'places', ITEM: 'items', PERSON: 'people', STAY: 'stays' }
const SUBJECT_LABEL: Record<SubjectType, string> = { PLACE: 'Địa điểm', ITEM: 'Món đồ', PERSON: 'Người', STAY: 'Lượt ở' }
const positive = (value: string) => value ? Number(value) : undefined
const VIEWS = [{ id: 'attention', label: 'Cần chú ý' }, { id: 'all', label: 'Tất cả' }, { id: 'closed', label: 'Đã đóng' }] as const
const ROLES: Record<WorkRole, string> = { ANY: 'Mọi vai trò', ASSIGNEE: 'Đang phụ trách', PROPOSED: 'Chờ người này tiếp nhận', COORDINATOR: 'Đang điều phối' }
const FOCUS: Record<WorkFocus, string> = { BLOCKING: 'Cản bàn giao', OVERDUE: 'Quá hạn', PENDING: 'Chờ tiếp nhận', UNASSIGNED: 'Chưa phân công' }

export function WorkPage() {
  const { workspaceId: ws = '' } = useParams()
  const calendar = useScheduleReturn(ws)
  const { pathname, search } = useLocation()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const status = params.get('status') as WorkStatus | null
  const source = params.get('source') ?? undefined
  const personId = params.get('person')
  const placeId = params.get('place')
  const role = params.get('role') as WorkRole | null
  const focus = params.get('focus') as WorkFocus | null
  const term = params.get('q') ?? ''
  const q = useDebouncedValue(term.trim(), 250)
  const person = usePerson(ws, isId(personId) ? personId : undefined)
  const requested = params.get('view')
  const view = VIEWS.find((entry) => entry.id === requested)?.id ?? (source || status || focus || params.get('closed') === 'true' ? 'all' : 'attention')
  const [creating, setCreating] = useState(false)
  const [assigning, setAssigning] = useState(false)
  const filter: WorkFilter = {
    status: status && Object.hasOwn(WORK_STATUS, status) ? status : undefined, source,
    attention: view === 'attention' || (!requested && params.get('attention') === 'true'),
    includeClosed: view === 'all', closedOnly: view === 'closed',
    personId: isId(personId) ? personId : undefined, placeId: isId(placeId) ? placeId : undefined, q: q || undefined,
    role: isId(personId) && role && role !== 'ANY' && Object.hasOwn(ROLES, role) ? role : undefined,
    focus: view !== 'closed' && focus && Object.hasOwn(FOCUS, focus) ? focus : undefined,
  }
  const list = useCursorList({ queryKey: ['work-items', ws, filter], fetchPage: (cursor) => listWork(ws, filter, cursor), meta: { refreshAfterWrites: true } })
  useOperationAnchor(list.items)
  function update(key: string, value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    if (key === 'view') {
      next.delete('status')
      next.delete('attention')
      next.delete('closed')
      if (value === 'closed') next.delete('focus')
    }
    if (key === 'status') next.set('view', view)
    if (key === 'person' && !value) next.delete('role')
    if (key === 'focus' && value) {
      next.set('view', 'all')
      next.delete('status')
    }
    setParams(next, { replace: true })
  }
  return (
    <Stack>
      <PageHeader title="Việc hôm nay"
        actions={<>{calendar && <ButtonLink to={calendar} variant="outline">Về lịch bàn giao</ButtonLink>}
          <ButtonLink to={`/w/${ws}/work/shift${filter.placeId ? `?place=${filter.placeId}` : ''}`} variant="outline">Giao ca</ButtonLink>
          <ActionMenu label="Thao tác danh sách việc" variant="page" groups={[[
            { label: 'Nhắc theo hồ sơ', icon: ListChecksIcon, onSelect: () => void navigate(`/w/${ws}/todos`) },
            { label: 'Phân công theo địa điểm', icon: UsersIcon, onSelect: () => setAssigning(true) },
          ]]} />
          <Button onClick={() => setCreating(true)}><PlusIcon aria-hidden /> Tạo việc</Button></>} />
      <div role="group" aria-label="Danh sách việc" className="flex flex-wrap gap-2">
        {VIEWS.map(({ id, label }) => (
          <Button key={id} variant={view === id ? 'default' : 'outline'} aria-pressed={view === id} onClick={() => update('view', id)}>{label}</Button>
        ))}
      </div>
      <div className="[&_[data-layout=bar]]:items-end">
        <FilterBar search={{ label: 'Tìm việc', placeholder: 'Tìm tên việc, phòng hoặc mã đồ', value: term, onChange: (value) => update('q', value) }}
          activeCount={[filter.status, filter.personId, filter.placeId, filter.focus, source].filter(Boolean).length}
          onClear={() => setParams({ view, ...(term ? { q: term } : {}) }, { replace: true })}>
          <div className="grid w-full min-w-0 gap-3 md:flex-auto md:basis-[31rem] md:grid-cols-3 md:items-start">
            <SelectField label="Trạng thái" value={filter.status ?? ''} options={[
              { value: '', label: 'Mọi trạng thái' },
              ...Object.entries(WORK_STATUS).filter(([value]) => view === 'all' || (view === 'closed') === ['DONE', 'NOT_APPLICABLE'].includes(value))
                .map(([value, label]) => ({ value, label })),
            ]} onChange={(event) => update('status', event.target.value)} />
            <WorkPersonField ws={ws} label="Người tham gia" value={person.data ?? null} onChange={(value) => update('person', value?.id ?? '')} />
            <WorkPlaceFilter ws={ws} id={filter.placeId} onChange={(value) => update('place', value ?? '')} />
          </div>
          {filter.personId && <SelectField label="Vai trò của người đã chọn" value={filter.role ?? 'ANY'}
            options={Object.entries(ROLES).map(([value, label]) => ({ value, label }))} onChange={(event) => update('role', event.target.value)} />}
          {view !== 'closed' && <SelectField label="Nhóm việc mở" value={filter.focus ?? ''} options={[
            { value: '', label: 'Mọi nhóm' }, ...Object.entries(FOCUS).map(([value, label]) => ({ value, label })),
          ]} onChange={(event) => update('focus', event.target.value)} />}
          {source && <Button variant="ghost" onClick={() => update('source', '')}>Bỏ lọc hồ sơ</Button>}
        </FilterBar>
      </div>
      {filter.focus && <ToneBadge tone="info">{FOCUS[filter.focus]}</ToneBadge>}
      <CursorListView list={list} empty={<EmptyState icon={ClipboardListIcon} title={view === 'attention' && !term && !status && !source && !personId && !placeId
        ? 'Chưa có việc cần chú ý' : 'Không có việc nào khớp bộ lọc'} />}>
        {(rows) => <RowList>{rows.map((row) => <li key={row.work.id} id={`work-${row.work.id}`} className="flex scroll-mt-16 flex-wrap items-start justify-between gap-x-6 gap-y-3 px-4 py-4 sm:px-5">
          <div className="min-w-0 flex-1 basis-64 space-y-2">
            <h2 className="record-title"><Link className="inline-block min-h-7 underline-offset-4 hover:text-primary hover:underline" to={`/w/${ws}/work/${row.work.id}`}
              state={{ ...operationReturn(pathname, search, `work-${row.work.id}`), calendarFrom: calendar }}>{workTitle(row)}</Link></h2>
            <MetadataList items={[row.placeName, row.assigneeName ?? 'Chưa phân công', `Hạn ${formatDate(row.work.dueOn)}`]} />
          </div>
          <WorkBadges row={row} />
        </li>)}</RowList>}
      </CursorListView>
      {creating && <CreateDialog ws={ws} onClose={() => setCreating(false)} />}
      {assigning && <WorkResponsibilities ws={ws} onClose={() => setAssigning(false)} />}
    </Stack>
  )
}

function WorkBadges({ row }: { row: WorkView }) {
  return <div className="flex min-w-0 max-w-full flex-wrap gap-1.5">
    <ToneBadge tone={row.work.status === 'DONE' ? 'success' : 'neutral'}>{WORK_STATUS[row.work.status]}</ToneBadge>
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
  const [stayId, setStayId] = useState<string | null>(null)
  const [error, setError] = useState('')
  const create = useMutation({ mutationFn: (form: Parameters<typeof createWork>[1]) => createWork(ws, form), onSuccess: (row) => {
    refreshAfterWrites(client); toast.add({ title: 'Đã tạo việc', type: 'success' }); void navigate(`/w/${ws}/work/${row.work.id}`)
  } })
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const value = (key: string) => String(form.get(key) ?? '').trim()
    const subjectId = type === 'PLACE' ? place?.id : type === 'ITEM' ? itemId : type === 'PERSON' ? subjectPerson?.id : stayId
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
      {type === 'STAY' && <WorkStayField ws={ws} id={stayId} onChange={setStayId} />}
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
  const { state } = useLocation()
  const [params, setParams] = useSearchParams()
  const [action, setAction] = useState<WorkAction | null>(null)
  const back = useOperationReturn(ws, `/w/${ws}/work`)
  const calendar = useScheduleReturn(ws)
  const work = row.work
  const history = useQuery<WorkEvent[], ApiError>({ queryKey: ['work-items', ws, work.id, 'events'], queryFn: () => workHistory(ws, work.id), meta: { refreshAfterWrites: true } })
  const repairEligible = Boolean(row.placeId) && (work.subjectType === 'PLACE' || work.subjectType === 'ITEM')
  const repairQuery = useOutsourcedRepair(ws, work.id, repairEligible)
  const warrantyQuery = useRepairWarranty(ws, work.id, repairEligible)
  const repairStage = repairQuery.data?.repair?.stage
  const managedRepair = Boolean(repairStage && repairStage !== 'CANCELLED')
  const warrantyCases = warrantyQuery.data?.cases ?? []
  const openWarranty = warrantyCases.find(({ incident }) => incident?.stage !== 'CLOSED' && incident?.stage !== 'DISMISSED')?.incident
  const warrantyWork = warrantyCases.find(({ incident }) => incident?.sourceWorkId !== work.id)?.incident
  const coveredWork = Boolean(warrantyWork && warrantyWork.spendWorkId !== work.id)
  const recurrenceReport = params.get('recurrenceReport')
  const initialReport = isId(recurrenceReport) ? recurrenceReport : undefined
  const closed = work.status === 'DONE' || work.status === 'NOT_APPLICABLE'
  const source = work.sourceKey?.split(':')[0]
  const stayHandover = source === 'ARRIVAL' || source === 'MOVE_OUT'
  const nextAction: Record<WorkStatus, WorkAction> = {
    OPEN: 'START', IN_PROGRESS: 'SUBMIT', VERIFY: 'COMPLETE', DONE: 'REOPEN', NOT_APPLICABLE: 'REOPEN',
  }
  const next = nextAction[work.status]
  const repairOwnsPrimary = (managedRepair || openWarranty || coveredWork) && (next === 'COMPLETE' || next === 'SUBMIT' || next === 'REOPEN')
  const primary = !closed && work.proposedAssigneeId ? 'ACCEPT' : (!closed && stayHandover) || repairOwnsPrimary ? null : next
  const actions: WorkAction[] = closed ? [] : ['NOTE', 'ASSIGN', 'OFFER', 'RESCHEDULE', 'SNOOZE', 'BLOCK', 'START', 'SUBMIT', 'COMPLETE', 'DISMISS']
  const subjectLink = `/w/${ws}/${SUBJECT_PATH[work.subjectType]}/${work.subjectId}${stayHandover || source === 'HANDOVER_ISSUE' ? '#bien-ban' : ''}`
  const available = actions.filter((entry) => entry !== primary && !(entry === 'COMPLETE' && stayHandover)
    && !((managedRepair || openWarranty) && (entry === 'SUBMIT' || entry === 'COMPLETE' || entry === 'DISMISS'))
    && !(entry === 'RESCHEDULE' && (stayHandover || source === 'DOCUMENT'))
    && !(entry === 'SNOOZE' && (source === 'MOVE_OUT' || blocksHandover(row) || row.overdue))
    && !(entry === 'BLOCK' && (work.blockingPrepId || source === 'PLACE_PREP')))
  return <Stack>
    <PageHeader title={workTitle(row)} actions={<>
      <ButtonLink to={calendar ?? back.href} state={state?.calendarFrom ? { operationFrom: state.calendarFrom } : undefined}
        variant="outline">{calendar ? 'Quay lại lịch bàn giao' : back.shift ? 'Quay lại giao ca' : 'Danh sách việc'}</ButtonLink>
      {available.length > 0 && <ActionMenu label="Thao tác khác" variant="page"
        groups={ACTION_GROUPS.map((group) => group.filter((value) => available.includes(value)).map((value) => ({
          label: ACTION[value], icon: ACTION_ICONS[value], destructive: value === 'DISMISS', onSelect: () => setAction(value),
        })))} />}
      {primary ? <Button onClick={() => setAction(primary)}>{ACTION[primary]}</Button>
        : stayHandover ? <ButtonLink to={subjectLink}>Mở biên bản bàn giao</ButtonLink>
          : openWarranty || coveredWork ? <ButtonLink to="#bao-hanh">Mở hồ sơ bảo hành</ButtonLink>
            : <ButtonLink to="#sua-thue-ngoai">Mở hồ sơ thuê ngoài</ButtonLink>}
    </>} />
    <WorkBadges row={row} />
    <InfoCard title="Chi tiết việc"><InfoList rows={[
      { label: 'Hồ sơ', value: <Link className="text-primary hover:underline" to={subjectLink}>{row.subjectName ?? SUBJECT_LABEL[work.subjectType]}{row.subjectCode ? ` · ${row.subjectCode}` : ''}</Link> },
      { label: 'Địa điểm', value: row.placeId && row.placeName ? <Link className="text-primary hover:underline" to={`/w/${ws}/places/${row.placeId}`}>{row.placeName}</Link> : null },
      { label: 'Người phụ trách', value: row.assigneeName }, { label: 'Người điều phối', value: row.coordinatorName },
      { label: 'Hạn', value: formatDate(work.dueOn) }, { label: 'Kết quả mong đợi', value: work.expectedResult },
      { label: 'Bước kế tiếp', value: work.nextStep }, { label: 'Kết quả thực tế', value: work.result },
      { label: 'Ngày xử lý', value: work.resolvedOn ? formatDate(work.resolvedOn) : null },
    ]} /></InfoCard>
    {repairEligible && <Suspense fallback={null}>
      <RepairWarrantyPanel ws={ws} row={row} query={warrantyQuery} initialReport={initialReport} onClearReport={() => {
        setParams((previous) => { const next = new URLSearchParams(previous); next.delete('recurrenceReport'); return next }, { replace: true })
      }} />
      {!coveredWork && <OutsourcedRepairPanel ws={ws} row={row} query={repairQuery}
        warranty={openWarranty ? (openWarranty.spendWorkId === work.id && openWarranty.stage !== 'INSPECTING' ? 'quotes' : 'managed') : undefined} />}
    </Suspense>}
    {!coveredWork && <Suspense fallback={null}><WorkCostPanel ws={ws} row={row} /></Suspense>}
    <Section title="Lịch sử"><QueryListView query={history} empty="Chưa có lịch sử.">
      {(rows) => <RowList>{rows.map((event) => <HistoryRow key={event.id} ws={ws} event={event} />)}</RowList>}
    </QueryListView></Section>
    {action && <ActionDialog key={action} ws={ws} row={row} action={action} onClose={() => setAction(null)} />}
  </Stack>
}

function HistoryRow({ ws, event }: { ws: string; event: WorkEvent }) {
  const assignmentChanged = event.action === 'ACCEPT' || event.action === 'ASSIGN'
    || (event.action === 'OFFER' && event.previousAssigneeId !== event.assigneeId)
  const previous = usePerson(ws, assignmentChanged ? event.previousAssigneeId ?? undefined : undefined)
  const assignee = usePerson(ws, assignmentChanged ? event.assigneeId ?? undefined : undefined)
  const actor = usePerson(ws, event.actorId ?? undefined)
  const offer = event.action === 'OFFER' ? /^(.*) \((\d+)\)$/s.exec(event.reason) : null
  const proposed = usePerson(ws, offer?.[2])
  return <li className="space-y-1 px-4 py-3 text-sm">
    <p className="font-medium">{EVENTS[event.action] ?? event.action} <span className="font-normal text-muted-foreground">· {formatDateTime(event.createdAt)}</span></p>
    <p>{offer?.[1] ?? event.reason}</p>
    {assignmentChanged && <p className="text-muted-foreground">
      {previous.data?.fullName ?? (event.previousAssigneeId ? 'Người phụ trách trước' : 'Chưa phân công')} → {assignee.data?.fullName ?? (event.assigneeId ? 'Người phụ trách mới' : 'Chưa phân công')}
    </p>}
    {actor.data && (event.action !== 'ACCEPT' || actor.data.id !== assignee.data?.id) && <p className="text-muted-foreground">Ghi nhận bởi {actor.data.fullName}</p>}
    {proposed.data && <p className="text-muted-foreground">Đề nghị chuyển cho {proposed.data.fullName}</p>}
    {event.previousDueOn && event.dueOn && event.previousDueOn !== event.dueOn && <p className="text-muted-foreground">Hạn {formatDate(event.previousDueOn)} → {formatDate(event.dueOn)}</p>}
    {event.observedOn && <p className="text-muted-foreground">Ngày ghi nhận {formatDate(event.observedOn)}</p>}
    {event.inventoryId && <Link className="text-primary hover:underline" to={`/w/${ws}/inventories/${event.inventoryId}${event.evidenceId ? `#decision-${event.evidenceId}` : ''}`}>Xem phiếu kiểm kê</Link>}
  </li>
}

function ActionDialog({ ws, row, action, onClose }: { ws: string; row: WorkView; action: WorkAction; onClose: () => void }) {
  const client = useQueryClient()
  const [person, setPerson] = useState<PersonSummary | null>(null)
  const [actor, setActor] = useState<PersonSummary | null>(null)
  const [place, setPlace] = useState<PlaceSearchResult | null>(null)
  const [prep, setPrep] = useState('')
  const [relinquish, setRelinquish] = useState(false)
  const [error, setError] = useState('')
  const assignee = action === 'ASSIGN' || action === 'OFFER'
  const actorVisible = assignee || action === 'COMPLETE' || action === 'NOTE'
  const needsStep = action === 'START' || action === 'SNOOZE'
  const save = useMutation({ mutationFn: (body: Parameters<typeof changeWork>[2]) => changeWork(ws, row.work.id, body), onSuccess: (result) => {
    client.setQueryData(['work-items', ws, row.work.id], result); refreshAfterWrites(client); onClose()
  } })
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const value = (key: string) => String(form.get(key) ?? '').trim() || undefined
    const reason = value('reason')
    const verifierNeeded = action === 'COMPLETE' && (row.work.status === 'VERIFY' || blocksHandover(row))
    if (!reason || (assignee && !person) || (needsStep && !value('step')) || (verifierNeeded && !actor)) {
      setError('Nhập lý do và điền các mục cần thiết.'); return
    }
    setError('')
    save.mutate({ action, version: row.work.version, reason, nextStep: value('step'), dueOn: value('due'),
      remindOn: value('remind'), observedOn: value('observed'), assigneeId: person?.id,
      actorId: action === 'ACCEPT' ? row.work.proposedAssigneeId ?? undefined : actor?.id,
      placeId: place?.id, prepId: prep || undefined, relinquish })
  }
  const apiError = save.error as ApiError | null
  return <FormDialog open onOpenChange={(open) => !open && onClose()} title={ACTION[action]}>
    <DialogForm onSubmit={submit} onCancel={onClose} submitLabel={ACTION[action]} pending={save.isPending}
      errors={[error, apiError?.detail ?? ''].filter(Boolean)} conflict={apiError?.isVersionConflict ? { onReload: () => { refreshAfterWrites(client); onClose() }, isReloading: false } : null}>
      {assignee && <WorkPersonField ws={ws} label="Người nhận việc" value={person} onChange={setPerson} />}
      {actorVisible && <WorkPersonField ws={ws}
        label={assignee ? 'Người điều phối' : action === 'NOTE' ? 'Người ghi tiến độ' : 'Người xác nhận'} value={actor} onChange={setActor} />}
      {action === 'OFFER' && <CheckField label="Người điều phối giữ việc tạm thời" checked={relinquish} onChange={setRelinquish} />}
      {action === 'RESCHEDULE' && <TextField name="due" label="Hạn mới" type="date" defaultValue={row.work.dueOn} required />}
      {action === 'SNOOZE' && <TextField name="remind" label="Nhắc lại ngày" type="date" max={row.work.dueOn} required />}
      {action === 'BLOCK' && <><PlaceField ws={ws} label="Địa điểm cần chuẩn bị" searchLabel="Tìm địa điểm cần chuẩn bị" value={place}
        hint={row.placeName ? `Địa điểm của việc này là ${row.placeName}.` : undefined} onChange={(value) => { setPlace(value); setPrep('') }} />
        {(place?.id ?? row.placeId) && <WorkPrepField ws={ws} placeId={(place?.id ?? row.placeId)!} value={prep} onChange={setPrep} />}</>}
      {(action === 'SUBMIT' || action === 'COMPLETE') && <TextField name="observed" label="Ngày xử lý thực tế" type="date" />}
      <TextareaField name="reason" label={action === 'SUBMIT' || action === 'COMPLETE' ? 'Kết quả và căn cứ' : 'Lý do hoặc ghi chú'} required maxLength={500} rows={3} />
      {(needsStep || action === 'NOTE') && <TextareaField name="step" label="Bước kế tiếp" required={needsStep} maxLength={500} rows={2} />}
      {action === 'ACCEPT' && row.proposedAssigneeName && <Card className="p-3 text-sm">Đang chờ {row.proposedAssigneeName} tiếp nhận.</Card>}
    </DialogForm>
  </FormDialog>
}
