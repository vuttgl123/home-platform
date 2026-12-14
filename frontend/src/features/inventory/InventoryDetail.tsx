import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState, type FormEvent, type ReactNode } from 'react'
import { Link, useParams } from 'react-router'

import { refreshAfterWrites, type ApiError } from '@/api'
import { ButtonLink } from '@/components/common/ButtonLink'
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
import type { PersonSummary } from '@/features/people'
import { WorkItemField, WorkPersonField } from '@/features/work'
import { formatDateTime, formatNumber } from '@/lib/format'
import { isId } from '@/lib/ids'

import { confirmInventory, enterRoom, finishRoom, getInventory, INVENTORY_STATUS, recordDecision, recordObservation, submitInventory,
  type Condition, type Decision, type InventoryView, type Label, type Observation, type Outcome, type Room } from './api'
import { LabelLookup } from './QrTools'

const CONDITION: Record<Condition, string> = { OK: 'Có mặt, bình thường', DAMAGED: 'Có mặt, hỏng', NOT_FOUND: 'Chưa thấy', UNVERIFIED: 'Chưa xác minh' }
const OUTCOME: Record<Outcome, string> = { VERIFIED: 'Đã đối chiếu', DAMAGED: 'Đồ hỏng', MISSING: 'Thiếu đồ', MISPLACED: 'Sai vị trí', EXPLAINED: 'Đã có căn cứ', UNVERIFIED: 'Chưa xác minh' }
const options = <T extends string>(values: Record<T, string>) => Object.entries<string>(values).map(([value, label]) => ({ value, label }))

export function InventoryDetailPage() {
  const { workspaceId: ws = '', id } = useParams()
  const query = useQuery<InventoryView, ApiError>({ queryKey: ['inventories', ws, id], queryFn: () => getInventory(ws, id!), enabled: isId(id), meta: { refreshAfterWrites: true } })
  return <RecordView id={id} query={query} notFound={{ description: 'Đợt kiểm không tồn tại trong không gian này.', homeHref: `/w/${ws}/inventories` }}>
    {(view) => <InventoryDetail ws={ws} view={view} />}
  </RecordView>
}

type ActiveDialog = { type: 'enter' | 'submit' | 'confirm' } | { type: 'observe'; itemId?: string; previous?: Observation }
  | { type: 'review'; observation?: Observation; previous?: Decision }

function InventoryDetail({ ws, view }: { ws: string; view: InventoryView }) {
  const inventory = view.inventory
  const [selected, setSelected] = useState(view.rooms[0]?.placeId ?? '')
  const [dialog, setDialog] = useState<ActiveDialog | null>(null)
  const room = view.rooms.find((entry) => entry.placeId === selected)
  const client = useQueryClient()
  const result = useMutation({ mutationFn: () => finishRoom(ws, inventory.id, selected, { version: inventory.version, personId: room?.enteredBy ?? inventory.inspectorId }),
    onSuccess: (next) => updated(client, ws, next) })
  const closed = inventory.status === 'CONFIRMED'
  const expected = view.expected.filter((entry) => entry.placeId === selected)
  const replaced = new Set(view.observations.map((entry) => entry.previousId).filter(Boolean))
  const current = view.observations.filter((entry) => !replaced.has(entry.id))
  const observations = current.filter((entry) => entry.placeId === selected)
  const amended = new Set(view.decisions.map((entry) => entry.replacesId).filter(Boolean))
  const decisions = view.decisions.filter((entry) => entry.placeId === selected)
  return <Stack>
    <PageHeader title={inventory.name} description={`Danh sách dự kiến lấy lúc ${formatDateTime(inventory.snapshotAt)}`}
      actions={<><ButtonLink to={`/w/${ws}/inventories`} variant="outline">Các đợt kiểm</ButtonLink>
        {inventory.status === 'OPEN' && <Button onClick={() => setDialog({ type: 'submit' })}>Nộp kết quả</Button>}
        {inventory.status === 'SUBMITTED' && <Button onClick={() => setDialog({ type: 'confirm' })}>Xác nhận đợt kiểm</Button>}</>} />
    <div><ToneBadge tone={closed ? 'success' : 'neutral'}>{INVENTORY_STATUS[inventory.status]}</ToneBadge></div>
    <Section title="Phòng kiểm" actions={room && !closed ? <><Button variant="outline" onClick={() => setDialog({ type: 'enter' })}>Xác nhận đang tại phòng</Button>
      {room.enteredBy && <Button variant="outline" onClick={() => result.mutate()} disabled={result.isPending || Boolean(room.countedAt)}>Đã kiểm hết phòng</Button>}</> : undefined}>
      <div className="flex flex-wrap gap-2">{view.rooms.map((entry) => <Button key={entry.placeId} variant={entry.placeId === selected ? 'default' : 'outline'}
        aria-pressed={entry.placeId === selected} onClick={() => { setSelected(entry.placeId); result.reset() }}>{entry.name}</Button>)}</div>
      {room && <p className="text-sm text-muted-foreground">{room.countedAt ? `Đã kiểm hết phòng lúc ${formatDateTime(room.countedAt)}`
        : room.enteredAt ? `Đã xác nhận phòng lúc ${formatDateTime(room.enteredAt)}` : 'Chưa xác nhận đang tại phòng'}</p>}
      {result.error && <p role="alert" className="text-sm text-destructive">{(result.error as ApiError).detail ?? result.error.message}</p>}
    </Section>
    <Section title="Danh sách dự kiến" actions={room?.enteredBy && !closed ? <Button onClick={() => setDialog({ type: 'observe' })}>Ghi món tại phòng</Button> : undefined}>
      {expected.length === 0 ? <p className="text-sm text-muted-foreground">Không có món dự kiến tại phòng này.</p> : <RowList>
        {expected.map((entry) => {
          const observed = observations.find((item) => item.itemId === entry.itemId)
          const elsewhere = current.find((item) => item.itemId === entry.itemId && item.placeId !== selected && (item.quantity ?? 0) > 0 && item.conditionState !== 'UNVERIFIED')
          return <li key={entry.itemId} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm">
            <div><Link className="font-medium hover:underline" to={`/w/${ws}/items/${entry.itemId}`}>{entry.name}</Link>
              <p className="text-muted-foreground">{entry.code && `${entry.code} · `}Dự kiến {formatNumber(entry.quantity)}{elsewhere && ` · Đã thấy tại ${view.rooms.find((entry) => entry.placeId === elsewhere.placeId)?.name ?? 'phòng khác'}`}</p></div>
            <div className="flex flex-wrap items-center gap-2"><ToneBadge tone={observed?.conditionState === 'OK' ? 'success' : 'neutral'}>{observed ? CONDITION[observed.conditionState] : 'Chưa kiểm'}</ToneBadge>
              {room?.enteredBy && !closed && <Button size="sm" variant="outline" onClick={() => setDialog({ type: 'observe', itemId: entry.itemId, previous: observed })}>Ghi kết quả</Button>}</div>
          </li>
        })}
      </RowList>}
    </Section>
    <Section title="Quan sát và đối chiếu">
      {observations.length === 0 && <p className="text-sm text-muted-foreground">Chưa có quan sát tại phòng này.</p>}
      {observations.length > 0 && <RowList>{observations.map((entry) => <li key={entry.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm">
        <div><strong>{entry.itemName ?? 'Vật chưa xác minh'}</strong><p className="text-muted-foreground">{CONDITION[entry.conditionState]}{entry.quantity != null && ` · ${formatNumber(entry.quantity)}`} · {formatDateTime(entry.observedAt)}</p>
          {entry.note && <p>{entry.note}</p>}</div>
        {!closed && <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline" onClick={() => setDialog({ type: 'observe', itemId: entry.itemId ?? undefined, previous: entry })}>Ghi lại</Button>
          <Button size="sm" variant="outline" onClick={() => setDialog({ type: 'review', observation: entry })}>Đối chiếu</Button>
        </div>}
      </li>)}</RowList>}
      {view.observations.some((entry) => entry.placeId === selected && replaced.has(entry.id)) && <details className="text-sm">
        <summary className="cursor-pointer font-medium">Quan sát trước khi ghi lại</summary>
        <ul className="mt-2 space-y-1 text-muted-foreground">{view.observations.filter((entry) => entry.placeId === selected && replaced.has(entry.id)).map((entry) => <li key={entry.id}>{formatDateTime(entry.observedAt)} · {entry.itemName ?? 'Vật chưa xác minh'} · {CONDITION[entry.conditionState]} · {entry.quantity ?? '—'}{entry.note && ` · ${entry.note}`}</li>)}</ul>
      </details>}
    </Section>
    <Section title="Kết quả đã xác nhận">
      {decisions.length === 0 ? <p className="text-sm text-muted-foreground">Chưa có kết quả đã xác nhận.</p> : <RowList>
        {decisions.map((entry) => <li key={entry.id} className="flex flex-wrap items-start justify-between gap-2 px-4 py-3 text-sm">
          <div><strong>{OUTCOME[entry.outcome]}</strong>{entry.quantity != null && ` · ${entry.quantity}`} {amended.has(entry.id) && <ToneBadge tone="neutral">Đã đính chính</ToneBadge>}
            <p>{entry.note}</p><p className="text-muted-foreground">{formatDateTime(entry.reviewedAt)}</p>
            {entry.workId && <Link className="text-primary hover:underline" to={`/w/${ws}/work/${entry.workId}`}>Việc theo dõi</Link>}</div>
          {!amended.has(entry.id) && <Button size="sm" variant="outline" onClick={() => setDialog({ type: 'review', previous: entry,
            observation: current.find((row) => row.id === entry.observationId) ?? observations.find((row) => row.itemId === entry.itemId) })}>Đính chính</Button>}
        </li>)}
      </RowList>}
    </Section>
    {dialog && room && <InventoryDialog ws={ws} view={view} room={room} dialog={dialog} onClose={() => setDialog(null)} />}
  </Stack>
}

function updated(client: ReturnType<typeof useQueryClient>, ws: string, next: InventoryView) {
  client.setQueryData(['inventories', ws, next.inventory.id], next)
  refreshAfterWrites(client)
}

function InventoryDialog({ ws, view, room, dialog, onClose }: { ws: string; view: InventoryView; room: Room; dialog: ActiveDialog; onClose: () => void }) {
  const client = useQueryClient()
  const inventory = view.inventory
  const [label, setLabel] = useState<Label | null>(null)
  const [scanned, setScanned] = useState(false)
  const defaultItem = dialog.type === 'observe' ? dialog.itemId : undefined
  const [itemId, setItemId] = useState<string | null>(defaultItem ?? null)
  const [lookup, setLookup] = useState(true)
  const [condition, setCondition] = useState<Condition>(dialog.type === 'observe' ? dialog.previous?.conditionState ?? 'OK' : 'OK')
  const initialOutcome = dialog.type === 'review' ? dialog.previous?.outcome ?? outcomeFrom(dialog.observation) : 'VERIFIED'
  const [outcome, setOutcome] = useState<Outcome>(initialOutcome)
  const [needsWork, setNeedsWork] = useState(false)
  const [blocking, setBlocking] = useState(false)
  const [assignee, setAssignee] = useState<PersonSummary | null>(null)
  const [error, setError] = useState('')
  const base = { version: inventory.version, personId: inventory.inspectorId }
  const save = useMutation({ mutationFn: (operation: () => Promise<InventoryView>) => operation(), onSuccess: (next) => { updated(client, ws, next); onClose() } })
  const title = { enter: 'Xác nhận phòng thực tế', observe: 'Ghi quan sát tại chỗ', review: 'Xác nhận kết quả đối chiếu', submit: 'Nộp kết quả kiểm kê', confirm: 'Xác nhận đợt kiểm kê' }[dialog.type]
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const field = (key: string) => String(form.get(key) ?? '').trim() || undefined
    const quantity = field('quantity') !== undefined ? Number(field('quantity')) : undefined
    setError('')
    if (dialog.type === 'enter') save.mutate(() => enterRoom(ws, inventory.id, room.placeId, { ...base, scannedCode: label?.code }))
    if (dialog.type === 'submit') save.mutate(() => submitInventory(ws, inventory.id, base))
    if (dialog.type === 'confirm') save.mutate(() => confirmInventory(ws, inventory.id, { ...base, personId: inventory.managerId }))
    if (dialog.type === 'observe') {
      const chosen = condition === 'UNVERIFIED' ? label?.id ?? itemId ?? undefined : label?.id ?? itemId
      if ((!chosen && condition !== 'UNVERIFIED') || (condition !== 'NOT_FOUND' && condition !== 'UNVERIFIED' && (!quantity || quantity < 1))) {
        setError('Chọn món đồ và ghi số lượng quan sát được.'); return
      }
      const identification = condition === 'UNVERIFIED' ? 'UNVERIFIED' : scanned && label ? 'QR' : 'MANUAL'
      if (identification !== 'QR' && !field('note')) { setError('Ghi căn cứ nhận diện hoặc lý do chưa xác minh.'); return }
      save.mutate(() => recordObservation(ws, inventory.id, { version: inventory.version, placeId: room.placeId,
        itemId: chosen ?? undefined, condition, identification, inspectorId: base.personId, itemName: field('name'),
        note: field('note'), quantity, previousId: dialog.previous?.id, scannedCode: identification === 'QR' ? label?.code : undefined }))
    }
    if (dialog.type === 'review') {
      const note = field('note')
      const workId = field('work')
      if (!note || (workId && !isId(workId))) { setError('Nhập căn cứ đối chiếu và kiểm tra mã việc liên quan.'); return }
      save.mutate(() => recordDecision(ws, inventory.id, { version: inventory.version, placeId: room.placeId,
        itemId: dialog.observation?.itemId ?? dialog.previous?.itemId ?? undefined, observationId: dialog.observation?.id, outcome, quantity, note,
        reviewerId: inventory.managerId, replacesId: dialog.previous?.id, needsWork, workId, assigneeId: assignee?.id,
        dueOn: field('due'), blocksHandover: needsWork && blocking }))
    }
  }
  let content: ReactNode
  if (dialog.type === 'enter') content = <>
    <Card className="p-3 text-sm">Đối chiếu biển phòng trước khi tiếp tục. Đang chọn <strong>{room.name}</strong>.</Card>
    <LabelLookup ws={ws} kind="PLACE" value={label} onChange={(entry) => setLabel(entry)} />
  </>
  else if (dialog.type === 'observe') content = <>
    <SelectField label="Tình trạng thực tế" value={condition} options={options(CONDITION)} onChange={(event) => setCondition(event.target.value as Condition)} />
    {!defaultItem && <>
      <Button type="button" variant="outline" onClick={() => { setLookup(!lookup); setLabel(null); setScanned(false) }}>{lookup ? 'Tìm hồ sơ theo tên' : 'Tra bằng mã hoặc QR'}</Button>
      {lookup ? <LabelLookup ws={ws} kind="ITEM" value={label} onChange={(entry, fromScan) => { setLabel(entry); setScanned(fromScan) }} />
        : <WorkItemField ws={ws} value={itemId} onChange={setItemId} />}
    </>}
    {defaultItem && <LabelLookup ws={ws} kind="ITEM" value={label} onChange={(entry, fromScan) => { setLabel(entry); setScanned(fromScan) }} />}
    {condition === 'UNVERIFIED' && <TextField name="name" label="Tên hoặc mô tả vật quan sát" maxLength={200} defaultValue={dialog.previous?.itemName ?? undefined} />}
    {condition !== 'NOT_FOUND' && <TextField name="quantity" label="Số lượng thực thấy" type="number" min={0} max={1_000_000} defaultValue={dialog.previous?.quantity ?? undefined} />}
    <TextareaField name="note" label="Tình trạng, cách nhận diện hoặc căn cứ" maxLength={500} rows={3} defaultValue={dialog.previous?.note ?? undefined} />
  </>
  else if (dialog.type === 'review') content = <>
    <p className="text-sm text-muted-foreground">{dialog.observation?.itemName ?? 'Vật chưa rõ hồ sơ'} · {room.name}</p>
    <SelectField label="Kết luận" value={outcome} options={options(OUTCOME)} onChange={(event) => setOutcome(event.target.value as Outcome)} />
    <TextField name="quantity" label="Số lượng đã xác minh" type="number" min={0} max={1_000_000} description="Bỏ trống để lấy số từ quan sát hoặc phần còn thiếu." />
    <TextareaField name="note" label="Căn cứ xác nhận hoặc đính chính" required maxLength={500} rows={3} />
    <CheckField label="Theo dõi xử lý" checked={needsWork} onChange={setNeedsWork} />
    {needsWork && <>
      <TextField name="work" label="ID việc đang mở (nếu cùng sự việc)" defaultValue={dialog.previous?.workId ?? undefined} description="Nếu bỏ trống, hệ thống tìm việc cùng món và loại chênh lệch." />
      <WorkPersonField ws={ws} label="Người xử lý việc mới" value={assignee} onChange={setAssignee} />
      <TextField name="due" label="Hạn xử lý việc mới" type="date" />
      <CheckField label="Chênh lệch cản lượt bàn giao kế tiếp" checked={blocking} onChange={setBlocking} />
    </>}
  </>
  else content = <p className="text-sm">Phòng và món chưa kiểm tiếp tục được ghi là chưa kiểm. Kết quả xác nhận có thể được đính chính kèm căn cứ.</p>
  const apiError = save.error as ApiError | null
  return <FormDialog open onOpenChange={(open) => !open && onClose()} title={title} description={room.name}>
    <DialogForm onSubmit={submit} onCancel={onClose} submitLabel="Xác nhận" pending={save.isPending}
      errors={[error, apiError?.detail ?? ''].filter(Boolean)} conflict={apiError?.isVersionConflict ? { onReload: () => { refreshAfterWrites(client); onClose() }, isReloading: false } : null}>
      {content}
    </DialogForm>
  </FormDialog>
}

function outcomeFrom(observation?: Observation): Outcome {
  switch (observation?.conditionState) {
    case 'DAMAGED': return 'DAMAGED'
    case 'NOT_FOUND': return 'MISSING'
    case 'UNVERIFIED': return 'UNVERIFIED'
    default: return 'VERIFIED'
  }
}
