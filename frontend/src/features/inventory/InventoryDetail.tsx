import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ScanLineIcon } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router'

import { currentUserId, refreshAfterWrites, type ApiError } from '@/api'
import { ButtonLink } from '@/components/common/ButtonLink'
import { MetadataList } from '@/components/data/MetadataList'
import { RowList } from '@/components/data/RowList'
import { ToneBadge } from '@/components/data/ToneBadge'
import { CheckField } from '@/components/form/CheckField'
import { DialogForm } from '@/components/form/DialogForm'
import { FormDialog } from '@/components/form/FormDialog'
import { SelectField } from '@/components/form/SelectField'
import { TextareaField } from '@/components/form/TextareaField'
import { TextField } from '@/components/form/TextField'
import { PageHeader } from '@/components/page/PageHeader'
import { RecordView } from '@/components/page/RecordView'
import { Section } from '@/components/page/Section'
import { Stack } from '@/components/page/Stack'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { EvidenceButton } from '@/features/media'
import type { PersonSummary } from '@/features/people'
import { getWork, WorkItemField, WorkLookup, WorkPersonField, type WorkView } from '@/features/work'
import { formatDateTime, formatNumber } from '@/lib/format'
import { isId, randomRequestId } from '@/lib/ids'
import { useOperationAnchor, useOperationReturn } from '@/lib/operation-navigation'

import { CONDITION, confirmInventory, enterRoom, finishRoom, getInventory, INVENTORY_STATUS, recordDecision, recordObservation, submitInventory,
  type Condition, type Decision, type InventoryView, type Label, type Observation, type Outcome, type Room } from './api'
import { observationDraftKey, readObservationDraft, writeObservationDraft, type ObservationDraft } from './observation-draft'
import { ObservationQueue } from './ObservationQueue'
import { useObservationQueue } from './use-observation-queue'
import { LabelLookup } from './QrTools'

const OUTCOME: Record<Outcome, string> = { VERIFIED: 'Đã đối chiếu', DAMAGED: 'Đồ hỏng', MISSING: 'Thiếu đồ', MISPLACED: 'Sai vị trí', EXPLAINED: 'Đã có căn cứ', UNVERIFIED: 'Chưa xác minh' }
const options = <T extends string>(values: Record<T, string>) => Object.entries<string>(values).map(([value, label]) => ({ value, label }))

export function InventoryDetailPage() {
  const { workspaceId: ws = '', id } = useParams()
  const query = useQuery<InventoryView, ApiError>({ queryKey: ['inventories', ws, id], queryFn: () => getInventory(ws, id!), enabled: isId(id), meta: { refreshAfterWrites: true } })
  return <RecordView id={id} query={query} notFound={{ description: 'Đợt kiểm không tồn tại trong không gian này.', homeHref: `/w/${ws}/inventories` }}>
    {(view) => <InventoryDetail key={`${ws}-${view.inventory.id}`} ws={ws} view={view} />}
  </RecordView>
}

type ActiveDialog = { type: 'enter' | 'submit' | 'confirm' | 'discard' } | { type: 'observe'; mode?: 'scan' | 'code'; itemId?: string; itemName?: string; previous?: Observation; draft?: ObservationDraft }
  | { type: 'review'; observation?: Observation; previous?: Decision }

function InventoryDetail({ ws, view }: { ws: string; view: InventoryView }) {
  const inventory = view.inventory
  const userId = currentUserId()
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const { hash, state: locationState } = useLocation()
  const requestedRoom = params.get('room') ?? view.decisions.find((entry) => hash === `#decision-${entry.id}`)?.placeId
  const selected = view.rooms.find((entry) => entry.placeId === requestedRoom)?.placeId ?? view.rooms[0]?.placeId ?? ''
  const [dialog, setDialog] = useState<ActiveDialog | null>(null)
  const [summary, setSummary] = useState<'rooms' | 'pending' | 'decisions' | null>(null)
  const [, setDraftChanged] = useState(0)
  const [queuedLabel, setQueuedLabel] = useState<string>()
  const [confirmed, setConfirmed] = useState<string | null>(() => view.rooms.some((entry) => entry.placeId === selected
    && entry.enteredBy === inventory.inspectorId) ? selected : null)
  const [saved, setSaved] = useState<Observation | null>(null)
  const room = view.rooms.find((entry) => entry.placeId === selected)
  const back = useOperationReturn(ws, `/w/${ws}/inventories`)
  const client = useQueryClient()
  const onSynced = useCallback((next: InventoryView) => updated(client, ws, next), [client, ws])
  const queue = useObservationQueue(ws, inventory.id, userId, onSynced)
  const result = useMutation({ mutationFn: () => finishRoom(ws, inventory.id, selected, { version: inventory.version, personId: inventory.inspectorId }),
    onSuccess: (next) => updated(client, ws, next) })
  const closed = inventory.status === 'CONFIRMED'
  const expected = view.expected.filter((entry) => entry.placeId === selected)
  const replaced = new Set(view.observations.map((entry) => entry.previousId).filter(Boolean))
  const current = view.observations.filter((entry) => !replaced.has(entry.id))
  const observations = current.filter((entry) => entry.placeId === selected)
  useOperationAnchor(view.rooms)
  const amended = new Set(view.decisions.map((entry) => entry.replacesId).filter(Boolean))
  const decisions = view.decisions.filter((entry) => entry.placeId === selected)
  const draftKey = userId && selected ? observationDraftKey(userId, ws, inventory.id, selected) : null
  const storedDraft = readObservationDraft(draftKey)
  const draft = storedDraft?.attempt && view.observations.some((entry) => entry.requestId === storedDraft.attempt?.id) ? undefined : storedDraft
  const canObserve = !closed && confirmed === selected && room?.enteredBy === inventory.inspectorId
  const observedCount = expected.filter((entry) => observations.some((observation) => observation.itemId === entry.itemId)).length
  const roomsCounted = view.rooms.filter((entry) => entry.countedAt).length
  const currentDecisions = view.decisions.filter((entry) => !amended.has(entry.id))
  const reviewed = new Set(currentDecisions.map((entry) => entry.observationId))
  const pending = current.filter((entry) => !reviewed.has(entry.id))
  const unchecked = view.rooms.filter((entry) => !entry.countedAt)
  const roomName = (id: string) => view.rooms.find((entry) => entry.placeId === id)?.name ?? 'Phòng kiểm'
  function chooseRoom(id: string, anchor?: string) {
    if (anchor) navigate({ search: new URLSearchParams({ room: id }).toString(), hash: `#${anchor}` }, { state: locationState })
    else if (id !== selected) setParams({ room: id }, { replace: true, state: locationState })
    if (id === selected) return
    setConfirmed(null)
    setSaved(null)
    setQueuedLabel(undefined)
    result.reset()
  }
  return <Stack>
    <PageHeader title={inventory.name} description={`Danh sách dự kiến lấy lúc ${formatDateTime(inventory.snapshotAt)}`}
      actions={<><ButtonLink to={back.href} variant="outline">{back.shift ? 'Quay lại giao ca' : 'Các đợt kiểm'}</ButtonLink>
        {inventory.status === 'OPEN' && <Button variant="outline" disabled={queue.pending.length > 0} onClick={() => setDialog({ type: 'submit' })}>Nộp kết quả</Button>}
        {inventory.status === 'SUBMITTED' && <Button disabled={queue.pending.length > 0} onClick={() => setDialog({ type: 'confirm' })}>Xác nhận đợt kiểm</Button>}</>} />
    <div className="grid gap-3">
      <ToneBadge tone={closed ? 'success' : 'neutral'}>{INVENTORY_STATUS[inventory.status]}</ToneBadge>
      <div className="grid max-w-3xl grid-cols-2 gap-2 min-[370px]:grid-cols-3 sm:gap-3">
        <InventorySummaryMetric value={`${roomsCounted}/${view.rooms.length}`} before="Đã kiểm hết" after="phòng" onClick={() => setSummary('rooms')} />
        <InventorySummaryMetric value={pending.length} after="quan sát chờ đối chiếu" onClick={() => setSummary('pending')} />
        <InventorySummaryMetric value={currentDecisions.length} after="kết quả đã xác nhận" className="col-span-2 min-[370px]:col-span-1" onClick={() => setSummary('decisions')} />
      </div>
    </div>
    {summary && <InventorySummaryDialog title={{ rooms: 'Tiến độ theo phòng', pending: 'Quan sát chờ đối chiếu', decisions: 'Kết quả đã xác nhận' }[summary]}
      onClose={() => setSummary(null)} onOpen={(id, anchor) => { setSummary(null); chooseRoom(id, anchor) }} rows={
        summary === 'rooms' ? view.rooms.map((entry) => ({ id: entry.placeId, anchor: `room-${entry.placeId}`, label: `${entry.name} · ${entry.countedAt ? 'Đã kiểm hết' : 'Chưa kiểm hết'}` })) :
          summary === 'pending' ? pending.map((entry) => ({ id: entry.placeId, anchor: `observation-${entry.id}`, label: `${entry.itemName ?? 'Vật chưa xác minh'} · ${roomName(entry.placeId)}` })) :
            currentDecisions.map((entry) => ({ id: entry.placeId, anchor: `decision-${entry.id}`, label: `${OUTCOME[entry.outcome]} · ${roomName(entry.placeId)}` }))} />}
    <SelectField label="Chọn phòng kiểm" value={selected} options={view.rooms.map((entry) => ({
      value: entry.placeId, label: `${entry.name}${entry.code ? ` · ${entry.code}` : ''}`,
    }))} onChange={(event) => chooseRoom(event.target.value)} />
    {room && <Card id={`room-${room.placeId}`} className="scroll-mt-16 gap-4 px-4 py-4 sm:px-6">
      <div className="space-y-2">
        <h2 className="section-title">{room.name}{room.code && <span className="supporting-text ms-2 font-normal">{room.code}</span>}</h2>
        <MetadataList items={[expected.length > 0 ? `${observedCount}/${expected.length} món dự kiến đã ghi nhận` : undefined, `${observations.length} quan sát`]} />
        <p className="record-note">{room.countedAt ? `Đã kiểm hết lúc ${formatDateTime(room.countedAt)}`
          : room.enteredAt ? `Xác nhận gần nhất lúc ${formatDateTime(room.enteredAt)}` : 'Chưa xác nhận đang tại phòng'}</p>
      </div>
      {!closed && <div className="flex flex-wrap gap-2">
        {canObserve && draft ? <>
          <Button onClick={() => setDialog({ type: 'observe', draft, previous: view.observations.find((entry) => entry.id === draft.previousId) })}>Tiếp tục bản nháp</Button>
          <Button variant="outline" onClick={() => setDialog({ type: 'discard' })}>Bỏ bản nháp</Button>
        </> : canObserve ? <>
          <Button onClick={() => setDialog({ type: 'observe', mode: 'scan' })}><ScanLineIcon aria-hidden /> Quét món</Button>
          <Button variant="outline" onClick={() => setDialog({ type: 'observe', mode: 'code' })}>Nhập mã</Button>
          {!room.countedAt && <Button variant="outline" onClick={() => result.mutate()} disabled={result.isPending}>Đã kiểm hết phòng</Button>}
        </> : <Button onClick={() => setDialog({ type: 'enter' })}>Xác nhận đang tại phòng</Button>}
      </div>}
      <p role="status" className="text-sm font-medium empty:absolute">
        {queuedLabel ? `Đã thêm ${queuedLabel} vào hàng chờ trên thiết bị.` : saved && `Đã lưu ${saved.itemName ?? 'vật chưa xác minh'} tại ${room.name} · ${formatDateTime(saved.observedAt)}`}
      </p>
      {result.error && <p role="alert" className="text-sm text-destructive">{(result.error as ApiError).detail ?? result.error.message}</p>}
    </Card>}
    <ObservationQueue queue={queue} view={view} />
    <Section title="Danh sách dự kiến">
      {expected.length === 0 ? <p className="text-sm text-muted-foreground">Không có món dự kiến tại phòng này.</p> : <RowList>
        {expected.map((entry) => {
          const observed = observations.find((item) => item.itemId === entry.itemId)
          const elsewhere = current.find((item) => item.itemId === entry.itemId && item.placeId !== selected && (item.quantity ?? 0) > 0 && item.conditionState !== 'UNVERIFIED')
          return <li key={entry.itemId} className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3 px-4 py-4 sm:px-5">
            <div className="min-w-0 flex-1 basis-56 space-y-2"><h3 className="record-title"><Link className="inline-block min-h-7 underline-offset-4 hover:text-primary hover:underline" to={`/w/${ws}/items/${entry.itemId}`}>{entry.name}</Link></h3>
              <MetadataList items={[entry.code, `Dự kiến ${formatNumber(entry.quantity)} tại ${room?.name}`, elsewhere ? `Đã thấy tại ${view.rooms.find((entry) => entry.placeId === elsewhere.placeId)?.name ?? 'phòng khác'}` : undefined]} /></div>
            <div className="flex min-w-0 flex-wrap items-center gap-2"><ToneBadge tone={observed?.conditionState === 'OK' ? 'success' : 'neutral'}>{observed ? CONDITION[observed.conditionState] : 'Chưa kiểm'}</ToneBadge>
              {canObserve && !draft && <Button size="sm" variant="outline" onClick={() => setDialog({ type: 'observe', itemId: entry.itemId, itemName: entry.name, previous: observed })}>{observed ? 'Ghi lại' : 'Ghi kết quả'}</Button>}</div>
          </li>
        })}
      </RowList>}
    </Section>
    <Section title="Quan sát và đối chiếu">
      {observations.length === 0 && <p className="text-sm text-muted-foreground">Chưa có quan sát tại phòng này.</p>}
      {observations.length > 0 && <RowList>{observations.map((entry) => {
        const expectedPlace = view.expected.find((item) => item.itemId === entry.itemId)?.placeId
        const decisionsForItem = decisions.filter((decision) => !amended.has(decision.id))
        const confirmedDecision = decisionsForItem.find((decision) => decision.observationId === entry.id)
        const lastSameOutcome = entry.itemId ? decisionsForItem.find((decision) =>
          decision.itemId === entry.itemId && decision.outcome === outcomeFrom(entry, expectedPlace)) : undefined
        return <li key={entry.id} id={`observation-${entry.id}`} className="flex scroll-mt-16 flex-wrap items-start justify-between gap-x-6 gap-y-3 px-4 py-4 target:bg-primary/10 sm:px-5">
        <div className="min-w-0 flex-1 basis-56 space-y-2"><h3 className="record-title">{entry.itemName ?? 'Vật chưa xác minh'}</h3>
          <MetadataList items={[CONDITION[entry.conditionState], entry.quantity == null ? undefined : formatNumber(entry.quantity), formatDateTime(entry.observedAt)]} />
          {entry.note && <p className="record-note">{entry.note}</p>}</div>
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <EvidenceButton ws={ws} owner={{ type: 'OBSERVATION', id: entry.id }} title={`${entry.itemName ?? 'Vật chưa xác minh'} · ${room?.name ?? ''}`} />
          {confirmedDecision && <ToneBadge tone="success">Đã đối chiếu</ToneBadge>}
          {canObserve && !draft && <Button size="sm" variant="outline" onClick={() => setDialog({ type: 'observe', itemId: entry.itemId ?? undefined, itemName: entry.itemName ?? undefined, previous: entry })}>Ghi lại</Button>}
          {!closed && !confirmedDecision && <Button size="sm" variant="outline"
            onClick={() => setDialog({ type: 'review', observation: entry, previous: lastSameOutcome })}>
            {lastSameOutcome ? 'Cập nhật đối chiếu' : 'Đối chiếu'}
          </Button>}
        </div>
      </li>})}</RowList>}
      {view.observations.some((entry) => entry.placeId === selected && replaced.has(entry.id)) && <details className="text-sm"
        open={view.observations.some((entry) => hash === `#observation-${entry.id}` && replaced.has(entry.id)) || undefined}>
        <summary className="cursor-pointer font-medium">Quan sát trước khi ghi lại</summary>
        <ul className="mt-2 space-y-1 text-muted-foreground">{view.observations.filter((entry) => entry.placeId === selected && replaced.has(entry.id)).map((entry) => <li key={entry.id} id={`observation-${entry.id}`} className="flex scroll-mt-16 flex-wrap items-center gap-2 target:bg-primary/10">
          <span>{formatDateTime(entry.observedAt)} · {entry.itemName ?? 'Vật chưa xác minh'} · {CONDITION[entry.conditionState]} · {entry.quantity ?? '—'}{entry.note && ` · ${entry.note}`}</span>
          <EvidenceButton ws={ws} owner={{ type: 'OBSERVATION', id: entry.id }} title={`${entry.itemName ?? 'Vật chưa xác minh'} · ${formatDateTime(entry.observedAt)}`} />
        </li>)}</ul>
      </details>}
    </Section>
    <Section title="Kết quả đã xác nhận">
      {decisions.length === 0 ? <p className="text-sm text-muted-foreground">Chưa có kết quả đã xác nhận.</p> : <RowList>
        {decisions.map((entry) => <li key={entry.id} id={`decision-${entry.id}`} className="flex scroll-mt-16 flex-wrap items-start justify-between gap-x-6 gap-y-3 px-4 py-4 target:bg-primary/10 sm:px-5">
          <div className="min-w-0 flex-1 basis-56 space-y-2">
            <div className="flex flex-wrap items-center gap-2"><h3 className="record-title">{OUTCOME[entry.outcome]}</h3>{entry.quantity != null && <span className="supporting-text tabular-nums">{entry.quantity}</span>} {amended.has(entry.id) && <ToneBadge tone="neutral">Đã đính chính</ToneBadge>}</div>
            <MetadataList items={[formatDateTime(entry.reviewedAt)]} /><p className="record-note">{entry.note}</p>
            {entry.workId && <Link className="inline-block min-h-7 text-sm font-medium text-primary underline-offset-4 hover:underline" to={`/w/${ws}/work/${entry.workId}`}>Việc theo dõi</Link>}</div>
          {!amended.has(entry.id) && <Button size="sm" variant="outline" onClick={() => setDialog({ type: 'review', previous: entry,
            observation: current.find((row) => row.id === entry.observationId) ?? observations.find((row) => row.itemId === entry.itemId) })}>Đính chính</Button>}
        </li>)}
      </RowList>}
    </Section>
    {dialog?.type === 'discard' && room && <FormDialog open onOpenChange={(open) => !open && setDialog(null)} title="Bỏ bản nháp" description={room.name}>
      <DialogForm destructive submitLabel="Bỏ bản nháp" onCancel={() => setDialog(null)} onSubmit={(event) => {
        event.preventDefault()
        writeObservationDraft(draftKey)
        setDraftChanged((previous) => previous + 1)
        setDialog(null)
      }}><p className="text-sm">Nội dung đang nhập ở phòng này sẽ được bỏ.</p></DialogForm>
    </FormDialog>}
    {dialog && dialog.type !== 'discard' && room && <InventoryDialog ws={ws} view={view} room={room} current={observations} dialog={dialog}
      draftKey={draftKey} queue={queue} onQueued={(label) => { setQueuedLabel(label); setDialog(null) }} pending={pending} unchecked={unchecked} onBrowseRoom={(id) => { setDialog(null); chooseRoom(id) }} onClose={() => setDialog(null)}
      onSaved={(observation) => {
        if (dialog.type === 'enter') setConfirmed(room.placeId)
        if (observation) { setSaved(observation); setQueuedLabel(undefined) }
        setDialog(null)
      }} />}
  </Stack>
}

function InventorySummaryMetric({ value, before, after, className, onClick }: {
  value: number | string; before?: string; after: string; className?: string; onClick: () => void;
}) {
  const label = [before, value, after].filter((part) => part != null).join(' ')
  return <Button aria-label={label} variant="outline" onClick={onClick}
    className={`h-auto min-w-0 flex-col items-start gap-1.5 px-3 py-3 text-left whitespace-normal sm:px-4 ${className ?? ''}`}>
    <span className="record-title text-xl tabular-nums">{value}</span>
    <span className="supporting-text text-left">{before ? `${before} ${after}` : after}</span>
  </Button>
}

function InventorySummaryDialog({ title, rows, onClose, onOpen }: {
  title: string; rows: { id: string; anchor: string; label: string }[];
  onClose: () => void; onOpen: (id: string, anchor: string) => void;
}) {
  return <FormDialog open title={title} onOpenChange={(open) => !open && onClose()}>
    {rows.length ? <RowList>{rows.map((row) => <li key={row.anchor} className="px-4 py-2">
      <Button variant="link" className="h-auto whitespace-normal p-0 text-left" onClick={() => onOpen(row.id, row.anchor)}>{row.label}</Button>
    </li>)}</RowList> : <p className="text-sm text-muted-foreground">Chưa có mục nào trong danh sách này.</p>}
  </FormDialog>
}

function updated(client: ReturnType<typeof useQueryClient>, ws: string, next: InventoryView) {
  client.setQueryData(['inventories', ws, next.inventory.id], next)
  refreshAfterWrites(client)
}

function InventoryDialog({ ws, view, room, current, dialog, draftKey, queue, onQueued, pending, unchecked, onBrowseRoom, onClose, onSaved }: {
  ws: string; view: InventoryView; room: Room; current: Observation[]; dialog: ActiveDialog; draftKey: string | null;
  queue: ReturnType<typeof useObservationQueue>; onQueued: (label: string) => void;
  pending: Observation[]; unchecked: Room[]; onBrowseRoom: (id: string) => void;
  onClose: () => void; onSaved: (observation?: Observation) => void
}) {
  const client = useQueryClient()
  const inventory = view.inventory
  const restored = dialog.type === 'observe' ? dialog.draft : undefined
  const [label, setLabel] = useState<Label | null>(restored?.label ?? null)
  const [scanned, setScanned] = useState(restored?.scanned ?? false)
  const [draftCode, setDraftCode] = useState(restored?.code ?? '')
  const defaultItem = dialog.type === 'observe' ? dialog.itemId ?? restored?.itemId : undefined
  const [itemId, setItemId] = useState<string | null>(defaultItem ?? null)
  const [lookup, setLookup] = useState(true)
  const [lookingUp, setLookingUp] = useState(false)
  const [conditionInput, setCondition] = useState<Condition | null>(restored?.condition ?? null)
  const [chosenName, setChosenName] = useState(dialog.type === 'observe' ? dialog.itemName ?? restored?.itemName : undefined)
  const [fields, setFields] = useState<ObservationDraft['fields']>(restored?.fields ?? {})
  const [dirty, setDirty] = useState(Boolean(restored))
  const [draftAvailable, setDraftAvailable] = useState(true)
  const queueOnSubmit = useRef(false)
  const chosen = label?.id ?? itemId
  const previous = dialog.type === 'observe' ? (chosen ? current.filter((entry) => entry.itemId === chosen).at(-1) : undefined) ?? dialog.previous : undefined
  const condition = conditionInput ?? previous?.conditionState ?? 'OK'
  const expected = chosen ? view.expected.find((entry) => entry.itemId === chosen) : undefined
  const expectedRoom = view.rooms.find((entry) => entry.placeId === expected?.placeId)
  const reviewExpected = dialog.type === 'review' && dialog.observation?.itemId
    ? view.expected.find((entry) => entry.itemId === dialog.observation?.itemId) : undefined
  const initialOutcome = dialog.type === 'review' ? dialog.previous?.outcome ?? outcomeFrom(dialog.observation, reviewExpected?.placeId) : 'VERIFIED'
  const [outcome, setOutcome] = useState<Outcome>(initialOutcome)
  const existingWorkId = dialog.type === 'review' ? dialog.previous?.workId : undefined
  const [trackWork, setTrackWork] = useState<boolean | null>(null)
  const [blocking, setBlocking] = useState(false)
  const [pickedWork, setPickedWork] = useState<WorkView | null | undefined>(undefined)
  const originalWork = useQuery({
    queryKey: ['work-items', ws, existingWorkId], queryFn: () => getWork(ws, existingWorkId!), enabled: Boolean(existingWorkId),
  })
  const originalStillOpen = originalWork.data && ['OPEN', 'IN_PROGRESS', 'VERIFY'].includes(originalWork.data.work.status)
  const needsWork = trackWork ?? Boolean(originalStillOpen)
  const linkedWork = pickedWork === undefined ? (originalStillOpen ? originalWork.data : undefined) : pickedWork
  const [assignee, setAssignee] = useState<PersonSummary | null>(null)
  const [error, setError] = useState('')
  const [reloading, setReloading] = useState(false)
  const attempt = useRef<ObservationDraft['attempt']>(restored?.attempt ?? null)
  const draft = {
    itemId: itemId ?? undefined, itemName: chosenName ?? previous?.itemName ?? undefined, label, scanned, condition,
    fields, previousId: previous?.id, code: draftCode,
  }
  useEffect(() => {
    if (dialog.type === 'observe' && dirty) {
      setDraftAvailable(writeObservationDraft(draftKey, {
        itemId: itemId ?? undefined, itemName: chosenName ?? previous?.itemName ?? undefined,
        label, scanned, condition, fields, previousId: previous?.id, attempt: attempt.current, code: draftCode,
      }))
    }
  }, [dialog.type, dirty, draftKey, itemId, chosenName, previous?.itemName, previous?.id, label, scanned, condition, fields, draftCode])
  function editField(key: keyof ObservationDraft['fields'], value: string) {
    setFields((previous) => ({ ...previous, [key]: value }))
    setDirty(true)
  }
  const base = { version: inventory.version, personId: inventory.inspectorId }
  const save = useMutation({ mutationFn: (operation: () => Promise<InventoryView>) => operation(), onSuccess: (next) => {
    updated(client, ws, next)
    if (dialog.type === 'observe') writeObservationDraft(draftKey)
    onSaved(next.observations.find((entry) => entry.requestId && entry.requestId === attempt.current?.id))
  } })
  const roomMismatch = dialog.type === 'enter' && label && label.id !== room.placeId
  const incomplete = dialog.type === 'confirm' && (unchecked.length > 0 || pending.length > 0)
  const title = { enter: 'Xác nhận phòng thực tế', observe: 'Ghi quan sát tại chỗ', review: 'Xác nhận kết quả đối chiếu', submit: 'Nộp kết quả kiểm kê', confirm: 'Xác nhận đợt kiểm kê', discard: 'Bỏ bản nháp' }[dialog.type]
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (save.isPending || lookingUp || roomMismatch || incomplete) return
    const form = new FormData(event.currentTarget)
    const field = (key: string) => String(form.get(key) ?? '').trim() || undefined
    const quantity = field('quantity') !== undefined ? Number(field('quantity')) : undefined
    setError('')
    if (dialog.type === 'enter' && !roomMismatch && !lookingUp) save.mutate(() => enterRoom(ws, inventory.id, room.placeId, { ...base, scannedCode: label?.code }))
    if (dialog.type === 'submit') save.mutate(() => submitInventory(ws, inventory.id, base))
    if (dialog.type === 'confirm') save.mutate(() => confirmInventory(ws, inventory.id, { ...base, personId: inventory.managerId }))
    if (dialog.type === 'observe') {
      if ((!chosen && condition !== 'UNVERIFIED') || (condition !== 'NOT_FOUND' && condition !== 'UNVERIFIED' && (!quantity || quantity < 1))) {
        setError('Chọn món đồ và ghi số lượng quan sát được.'); return
      }
      const identification = condition === 'UNVERIFIED' ? 'UNVERIFIED' : scanned && label ? 'QR' : 'MANUAL'
      const note = field('note') ?? (label && identification === 'MANUAL' ? `Nhận diện bằng mã ${label.code}.` : undefined)
      if (identification !== 'QR' && !note) { setError('Ghi căn cứ nhận diện hoặc lý do chưa xác minh.'); return }
      const observation = {
        placeId: room.placeId, itemId: chosen ?? undefined, condition, identification, inspectorId: base.personId, itemName: field('name'),
        note, quantity, scannedCode: identification === 'QR' ? label?.code : undefined,
      } as const
      const input = JSON.stringify(observation)
      if (attempt.current?.input !== input) attempt.current = { input, id: randomRequestId() }
      if (!queue.online || queueOnSubmit.current) {
        const saved = queue.enqueue({ ...observation, observedAt: new Date().toISOString(), previousId: previous?.id, requestId: attempt.current.id },
          label?.name ?? chosenName ?? previous?.itemName ?? observation.itemName ?? 'Vật chưa xác minh')
        if (!saved) { setError('Thiết bị chưa lưu được quan sát vào hàng chờ.'); return }
        writeObservationDraft(draftKey)
        onQueued(label?.name ?? chosenName ?? previous?.itemName ?? observation.itemName ?? 'vật chưa xác minh')
        return
      }
      writeObservationDraft(draftKey, { ...draft, attempt: attempt.current })
      const requestId = attempt.current.id
      save.mutate(() => recordObservation(ws, inventory.id, { ...observation, version: inventory.version, previousId: previous?.id, requestId }))
    }
    if (dialog.type === 'review') {
      const note = field('note')
      const workId = needsWork ? linkedWork?.work.id ?? (pickedWork === undefined ? existingWorkId ?? undefined : undefined) : undefined
      if (!note) { setError('Nhập căn cứ đối chiếu.'); return }
      save.mutate(() => recordDecision(ws, inventory.id, { version: inventory.version, placeId: room.placeId,
        itemId: dialog.observation?.itemId ?? dialog.previous?.itemId ?? undefined, observationId: dialog.observation?.id, outcome, quantity, note,
        reviewerId: inventory.managerId, replacesId: dialog.previous?.id, needsWork, workId, assigneeId: assignee?.id,
        dueOn: field('due'), blocksHandover: needsWork && blocking }))
    }
  }
  let content: ReactNode
  if (dialog.type === 'enter') content = <>
    <Card className="p-3 text-sm">Đối chiếu biển phòng trước khi tiếp tục. Đang chọn <strong>{room.name}{room.code ? ` · ${room.code}` : ''}</strong>.</Card>
    <LabelLookup ws={ws} kind="PLACE" value={label} onChange={(entry) => setLabel(entry)} onBusy={setLookingUp} />
    {roomMismatch && <p role="alert" className="text-sm text-destructive">Tem này thuộc {label.name}. Kiểm tra biển phòng và tra đúng mã của {room.name}.</p>}
  </>
  else if (dialog.type === 'observe') content = <>
    {defaultItem && !restored?.label ? <p className="font-medium">{chosenName ?? previous?.itemName}</p> : <>
      {lookup ? <LabelLookup ws={ws} kind="ITEM" value={label} initialCode={draftCode} startCamera={dialog.mode === 'scan'} onBusy={setLookingUp}
        offlineMatch={(code) => {
          const entry = view.expected.find((item) => item.code?.toUpperCase() === code.toUpperCase())
          return entry && { id: entry.itemId, code, name: entry.name, kind: 'ITEM', placeId: entry.placeId,
            placeName: view.rooms.find((item) => item.placeId === entry.placeId)?.name ?? null, quantity: entry.quantity }
        }}
        onCodeChange={(code) => { setDraftCode(code); setDirty(true) }}
        onChange={(entry, fromScan) => { setLabel(entry); setScanned(fromScan); if (entry) { setCondition(null); setFields({}); setDirty(true) } }} />
        : <WorkItemField ws={ws} value={itemId} onChange={(id, name) => { setItemId(id); setChosenName(name); setCondition(null); setFields({}); setDirty(true) }} />}
      <Button type="button" variant="ghost" disabled={lookingUp} onClick={() => {
        setLookup(!lookup); setLabel(null); setScanned(false); setItemId(null); setCondition(null)
      }}>{lookup ? 'Tìm hồ sơ theo tên' : 'Tra bằng mã hoặc QR'}</Button>
    </>}
    {chosen && expectedRoom && expectedRoom.placeId !== room.placeId && <Card className="gap-1 p-3 text-sm">
      <p>Dự kiến tại <strong>{expectedRoom.name}</strong>.</p><p>Đang quan sát tại <strong>{room.name}</strong>.</p>
    </Card>}
    {previous && <p role="status" className="text-sm text-muted-foreground">Đang ghi lại quan sát lúc {formatDateTime(previous.observedAt)}.</p>}
    {restored && <p role="status" className="text-sm text-muted-foreground">{restored.previousId !== previous?.id
      ? 'Quan sát gần nhất đã thay đổi. Đối chiếu nội dung bản nháp trước khi lưu.'
      : restored.attempt ? 'Bản nháp đã khôi phục. Lưu lại để kiểm tra lần gửi trước.' : 'Đã khôi phục bản nháp tại phòng này.'}</p>}
    {!draftAvailable && <p role="status" className="text-sm text-muted-foreground">Thiết bị chưa lưu được bản nháp. Giữ màn hình mở trong lúc nhập.</p>}
    <div key={chosen ?? 'unknown'} className="space-y-3">
      <SelectField label="Tình trạng thực tế" value={condition} options={options(CONDITION)} onChange={(event) => { setCondition(event.target.value as Condition); setDirty(true) }} />
      {condition === 'UNVERIFIED' && <TextField name="name" label="Tên hoặc mô tả vật quan sát" maxLength={200}
        value={fields.name ?? previous?.itemName ?? chosenName ?? ''} onChange={(event) => editField('name', event.target.value)} />}
      <div hidden={condition === 'NOT_FOUND'}><TextField name="quantity" label="Số lượng thực thấy" type="number" min={0} max={1_000_000}
        value={fields.quantity ?? previous?.quantity ?? (chosen && (label?.quantity === 1 || expected?.quantity === 1) ? 1 : '')}
        onChange={(event) => editField('quantity', event.target.value)} /></div>
      <TextareaField name="note" label="Tình trạng, cách nhận diện hoặc căn cứ" maxLength={500} rows={2}
        value={fields.note ?? previous?.note ?? ''} onChange={(event) => editField('note', event.target.value)} />
    </div>
  </>
  else if (dialog.type === 'review') content = <>
    <p className="text-sm text-muted-foreground">{dialog.observation?.itemName ?? 'Vật chưa rõ hồ sơ'} · Quan sát tại {room.name}
      {reviewExpected && reviewExpected.placeId !== room.placeId && ` · Dự kiến tại ${view.rooms.find((entry) => entry.placeId === reviewExpected.placeId)?.name ?? 'phòng khác'}`}</p>
    <SelectField label="Kết luận" value={outcome} options={options(OUTCOME)} onChange={(event) => setOutcome(event.target.value as Outcome)} />
    <TextField name="quantity" label="Số lượng đã xác minh" type="number" min={0} max={1_000_000} description="Bỏ trống để lấy số từ quan sát hoặc phần còn thiếu." />
    <TextareaField name="note" label="Căn cứ xác nhận hoặc đính chính" required maxLength={500} rows={3} />
    <CheckField label="Theo dõi xử lý" checked={needsWork} onChange={setTrackWork} />
    {needsWork && <>
      {existingWorkId && pickedWork === undefined && !linkedWork && <p className="text-sm text-muted-foreground">
        <Link className="text-primary hover:underline" to={`/w/${ws}/work/${existingWorkId}`}>Xem việc đã liên kết</Link>
      </p>}
      <WorkLookup ws={ws} value={linkedWork ?? null} onChange={setPickedWork} />
      {(!linkedWork || !linkedWork.work.assigneeId) && <WorkPersonField ws={ws} label="Người xử lý" value={assignee} onChange={setAssignee} />}
      {!linkedWork && <TextField name="due" label="Hạn xử lý việc mới" type="date" />}
      <CheckField label="Chênh lệch cản lượt bàn giao kế tiếp" checked={blocking} onChange={setBlocking} />
    </>}
  </>
  else if (incomplete) content = <div className="space-y-2 text-sm">
    <p role="status">Còn {unchecked.length} phòng chưa kiểm hết và {pending.length} quan sát chờ đối chiếu. Đợt kiểm tiếp tục ở trạng thái Chờ đối chiếu.</p>
    {[...new Set([...unchecked.map((entry) => entry.placeId), ...pending.map((entry) => entry.placeId)])].map((id) =>
      <Button key={id} type="button" variant="outline" onClick={() => onBrowseRoom(id)}>Mở {view.rooms.find((entry) => entry.placeId === id)?.name ?? 'phòng'}</Button>)}
  </div>
  else content = <p className="text-sm">{dialog.type === 'submit' ? 'Nộp đợt để người quản lý đối chiếu từng kết quả.' : 'Phòng đã kiểm hết và quan sát đã được đối chiếu. Các đính chính sau này sẽ giữ căn cứ gốc.'}</p>
  const apiError = save.error as ApiError | null
  async function reload() {
    setReloading(true)
    try {
      const next = await getInventory(ws, inventory.id)
      updated(client, ws, next)
      save.reset()
    } catch {
      setError('Không tải được dữ liệu mới. Nội dung đang nhập vẫn được giữ.')
    } finally {
      setReloading(false)
    }
  }
  const submitLabel = dialog.type === 'observe' ? (!queue.online ? 'Lưu vào hàng chờ' : save.isError ? 'Thử lưu lại' : 'Lưu và tiếp tục')
    : dialog.type === 'enter' && !label ? 'Xác nhận theo biển phòng' : 'Xác nhận'
  return <FormDialog open onOpenChange={(open) => !open && !save.isPending && onClose()} title={title} description={room.name}>
    <DialogForm onSubmit={submit} onCancel={() => { if (!save.isPending) onClose() }} submitLabel={submitLabel} pending={save.isPending}
      disabled={Boolean(roomMismatch) || lookingUp || incomplete}
      extra={dialog.type === 'observe' && queue.online && <Button variant="ghost" disabled={save.isPending || lookingUp} onClick={(event) => {
        queueOnSubmit.current = true
        event.currentTarget.form?.requestSubmit()
        queueOnSubmit.current = false
      }}>Thêm vào hàng chờ</Button>}
      errors={[error, apiError?.isVersionConflict ? '' : apiError?.detail || save.error?.message || ''].filter(Boolean)}
      conflict={apiError?.isVersionConflict ? { onReload: () => void reload(), isReloading: reloading } : null}>
      {content}
    </DialogForm>
  </FormDialog>
}
function outcomeFrom(observation?: Observation, expectedPlaceId?: string): Outcome {
  switch (observation?.conditionState) {
    case 'DAMAGED': return 'DAMAGED'
    case 'NOT_FOUND': return 'MISSING'
    case 'UNVERIFIED': return 'UNVERIFIED'
    default: return expectedPlaceId && expectedPlaceId !== observation?.placeId ? 'MISPLACED' : 'VERIFIED'
  }
}
