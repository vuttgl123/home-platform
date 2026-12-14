import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useRef, useState, type FormEvent } from 'react'
import { Link, useLocation } from 'react-router'

import { refreshAfterWrites, useCursorList, type ApiError, type RegistrySchemas } from '@/api'
import { ButtonLink } from '@/components/common/ButtonLink'
import { CursorListView } from '@/components/data/CursorListView'
import { MetadataList } from '@/components/data/MetadataList'
import { RowList } from '@/components/data/RowList'
import { ToneBadge } from '@/components/data/ToneBadge'
import { ErrorState } from '@/components/feedback/ErrorState'
import { ListSkeleton } from '@/components/feedback/ListSkeleton'
import { DialogForm } from '@/components/form/DialogForm'
import { FormDialog } from '@/components/form/FormDialog'
import { TextareaField } from '@/components/form/TextareaField'
import { TextField } from '@/components/form/TextField'
import { Section } from '@/components/page/Section'
import { Stack } from '@/components/page/Stack'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import type { PersonSummary } from '@/features/people'
import { WorkPersonField, workTitle, WORK_STATUS } from '@/features/work'
import { todayInBusinessZone } from '@/lib/dates'
import { formatDate, formatDateTime } from '@/lib/format'
import { randomRequestId } from '@/lib/ids'
import { operationReturn, useOperationAnchor } from '@/lib/operation-navigation'

import { annotateShiftHandoff, closeShiftHandoff, getShiftHandoff, listShiftHandoffs, previewShiftHandoff, type ShiftPacket, type ShiftScope, type ShiftSnapshot } from './handoff-api'

export function ShiftHistory({ ws, scope, open }: { ws: string; scope: Partial<ShiftScope>; open: (id: string) => void }) {
  const list = useCursorList({
    queryKey: ['shift-handoffs', ws, scope], fetchPage: (cursor) => listShiftHandoffs(ws, scope, cursor), meta: { refreshAfterWrites: true },
  })
  return <Section title="Ca đã chốt">
    <CursorListView list={list} empty="Chưa có phiếu giao ca trong phạm vi đang xem.">{(rows) =>
      <RowList>{rows.map((row) => <li key={row.id} className="space-y-2 px-4 py-4 sm:px-5">
        <h3><Button variant="link" className="record-title h-auto min-h-7 max-w-full whitespace-normal p-0 text-left" onClick={() => open(row.id)}>
          {formatDate(row.shiftOn)} · {row.placeName ?? 'Toàn không gian'}
        </Button></h3>
        <MetadataList items={[`${row.outgoingName} → ${row.incomingName}`, `Chốt lúc ${formatDateTime(row.createdAt)}`]} />
      </li>)}</RowList>}
    </CursorListView>
  </Section>
}

export function ShiftPacketView({ ws, id }: { ws: string; id: string }) {
  const query = useQuery({ queryKey: ['shift-handoffs', ws, id], queryFn: () => getShiftHandoff(ws, id) })
  if (query.isPending) return <ListSkeleton />
  if (query.error) return <ErrorState error={query.error as ApiError} onRetry={() => void query.refetch()} />
  return query.data ? <StoredPacket ws={ws} packet={query.data} /> : null
}

function StoredPacket({ ws, packet }: { ws: string; packet: ShiftPacket }) {
  const { summary, snapshot, notes } = packet
  const { pathname, search } = useLocation()
  const [adding, setAdding] = useState(false)
  const [compare, setCompare] = useState(false)
  const scope = { shiftOn: todayInBusinessZone(), placeId: summary.placeId ?? undefined }
  const live = useQuery({
    queryKey: ['shift-handoffs', ws, 'preview', scope], queryFn: () => previewShiftHandoff(ws, scope), enabled: compare,
    meta: { refreshAfterWrites: true },
  })
  const liveWork = live.data && new Map(live.data.snapshot.work.map((row) => [row.work.id, WORK_STATUS[row.work.status]]))
  const liveReviews = live.data && new Set(live.data.snapshot.reviews.map((row) => row.id))
  useOperationAnchor(snapshot.work)
  useOperationAnchor(snapshot.reviews)
  return <Stack>
    <Section title={`Phiếu ngày ${formatDate(summary.shiftOn)} · ${summary.placeName ?? 'Toàn không gian'}`}
      actions={<>
        <ButtonLink to={`/w/${ws}/work/shift/${summary.id}/print${search}`} variant="outline">Bản in phiếu</ButtonLink>
        <Button variant="outline" aria-pressed={compare} onClick={() => setCompare(!compare)}>So với hiện tại</Button>
      </>}>
      <Card className="gap-2 px-4 py-4 sm:px-5">
        <p className="record-title">{summary.outgoingName} → {summary.incomingName}</p>
        <MetadataList items={[`Chốt lúc ${formatDateTime(summary.createdAt)}`]} />
        {summary.note && <p className="record-note mt-1">{summary.note}</p>}
      </Card>
      {compare && live.isPending && <p role="status" className="supporting-text">Đang đối chiếu với ca hiện tại…</p>}
      {compare && live.error && <ErrorState error={live.error as ApiError} onRetry={() => void live.refetch()} />}
    </Section>
    <Section title="Việc lúc chốt">
      {snapshot.work.length === 0 ? <p className="text-sm text-muted-foreground">Ca này không có việc mở.</p> :
        <RowList>{snapshot.work.map((row) => <li key={row.work.id} id={`archived-work-${row.work.id}`} className="grid scroll-mt-16 gap-2.5 px-4 py-4 sm:px-5">
          <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
            <h3 className="record-title min-w-0 flex-1 basis-64"><Link className="inline-block min-h-7 underline-offset-4 hover:text-primary hover:underline" to={`/w/${ws}/work/${row.work.id}`}
              state={operationReturn(pathname, search, `archived-work-${row.work.id}`)}>{workTitle(row)}</Link></h3>
            <ToneBadge tone="neutral">{WORK_STATUS[row.work.status]}</ToneBadge>
          </div>
          <MetadataList items={[row.assigneeName ?? 'Chưa phân công', `Hạn ${formatDate(row.work.dueOn)}`, row.proposedAssigneeName ? `Chờ ${row.proposedAssigneeName} tiếp nhận` : undefined]} />
          {row.evidenceNote && <p className="record-note border-s-2 ps-3">{row.evidenceNote}</p>}
          {row.evidenceInventoryId && <Link className="inline-flex min-h-8 w-fit items-center text-sm font-medium text-primary underline-offset-4 hover:underline"
            to={`/w/${ws}/inventories/${row.evidenceInventoryId}${row.evidencePlaceId ? `?room=${row.evidencePlaceId}` : ''}${row.evidenceDecisionId ? `#decision-${row.evidenceDecisionId}` : ''}`}
            state={operationReturn(pathname, search, `archived-work-${row.work.id}`)}>Xem phiếu kiểm kê</Link>}
          {row.work.nextStep && <p className="supporting-text">{row.work.nextStep}</p>}
          {compare && liveWork && <p className="record-note max-w-fit rounded-md bg-muted px-2.5 py-1"><strong className="font-medium">Hiện tại</strong>{' · '}{liveWork.get(row.work.id) ?? 'Ngoài danh sách việc đang mở của ca'}</p>}
        </li>)}</RowList>}
    </Section>
    <Section title="Quan sát lúc chốt">
      {snapshot.reviews.length === 0 ? <p className="text-sm text-muted-foreground">Ca này không có quan sát chờ đối chiếu.</p> :
        <RowList>{snapshot.reviews.map((row) => <li key={row.id} id={`archived-review-${row.id}`} className="grid scroll-mt-16 gap-2.5 px-4 py-4 sm:px-5">
          <h3 className="record-title"><Link className="inline-block min-h-7 underline-offset-4 hover:text-primary hover:underline" to={`/w/${ws}/inventories/${row.inventoryId}?room=${row.placeId}#observation-${row.id}`}
            state={operationReturn(pathname, search, `archived-review-${row.id}`)}>{row.itemName ?? 'Vật chưa xác minh'}</Link></h3>
          <MetadataList items={[row.placeName, row.inventoryName, row.managerName ?? 'Chưa phân công']} />
          {row.note && <p className="record-note border-s-2 ps-3">{row.note}</p>}
          {compare && liveReviews && <p className="record-note max-w-fit rounded-md bg-muted px-2.5 py-1"><strong className="font-medium">Hiện tại</strong>{' · '}{liveReviews.has(row.id)
            ? 'Còn chờ đối chiếu' : 'Ngoài hàng chờ đối chiếu của ca'}</p>}
        </li>)}</RowList>}
    </Section>
    <Section title="Bổ sung sau chốt" actions={<Button variant="outline" onClick={() => setAdding(true)}>Thêm ghi chú</Button>}>
      {notes.length === 0 ? <p className="text-sm text-muted-foreground">Chưa có ghi chú bổ sung.</p> :
        <RowList>{notes.map((note) => <li key={note.id} className="space-y-2 px-4 py-4 sm:px-5">
          <p className="record-note">{note.note}</p><MetadataList items={[note.actorName, formatDateTime(note.createdAt)]} />
        </li>)}</RowList>}
    </Section>
    {adding && <ShiftNoteDialog ws={ws} id={summary.id} onClose={() => setAdding(false)} />}
  </Stack>
}

export function FinalizeShiftDialog({ ws, scope, onClose, onSaved }: {
  ws: string; scope: ShiftScope; onClose: () => void; onSaved: (packet: ShiftPacket) => void;
}) {
  const client = useQueryClient()
  const preview = useQuery({
    queryKey: ['shift-handoffs', ws, 'preview', scope], queryFn: () => previewShiftHandoff(ws, scope), staleTime: 0,
  })
  const [changed, setChanged] = useState<string[]>([])
  const [outgoing, setOutgoing] = useState<PersonSummary | null>(null)
  const [incoming, setIncoming] = useState<PersonSummary | null>(null)
  const [error, setError] = useState('')
  const request = useRef<string | undefined>(undefined)
  const save = useMutation({
    mutationFn: (request: RegistrySchemas['CloseRequest']) => closeShiftHandoff(ws, request),
    onSuccess: (packet) => { refreshAfterWrites(client); onSaved(packet) },
  })
  const conflict = (save.error as ApiError | null)?.code === 'SHIFT_CHANGED'
  async function refreshPreview() {
    const previous = preview.data?.snapshot
    const result = await preview.refetch()
    if (!result.data || result.isError) return
    setChanged(changedRows(previous, result.data.snapshot))
    save.reset()
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!preview.data || !outgoing || !incoming || outgoing.id === incoming.id) {
      setError('Chọn người bàn giao và người nhận ca khác nhau.')
      return
    }
    setError('')
    const note = String(new FormData(event.currentTarget).get('note') ?? '').trim() || undefined
    request.current ??= randomRequestId()
    save.mutate({ ...scope, note, requestId: request.current, fingerprint: preview.data.fingerprint, outgoingId: outgoing.id, incomingId: incoming.id })
  }
  return <FormDialog open onOpenChange={(open) => !open && onClose()} title="Chốt giao ca" description={formatDate(scope.shiftOn)}>
    <DialogForm onSubmit={submit} onCancel={onClose} submitLabel="Chốt phiếu" pending={save.isPending} disabled={!preview.data || preview.isFetching || conflict}
      errors={[error, conflict ? 'Dữ liệu đã thay đổi. Xem lại các dòng mới trước khi chốt.' : (save.error as ApiError | null)?.detail ?? ''].filter(Boolean)}>
      {preview.isPending && <ListSkeleton rows={2} />}
      {preview.error && <ErrorState error={preview.error as ApiError} onRetry={() => void refreshPreview()} />}
      {conflict && <Button type="button" variant="outline" onClick={() => void refreshPreview()}>Xem lại dữ liệu mới</Button>}
      {changed.length > 0 && <p role="status" className="text-sm">Đã thay đổi · {changed.join(', ')}</p>}
      {preview.data && <div className="space-y-1 text-sm">
        <p>{preview.data.snapshot.work.length} việc · {preview.data.snapshot.reviews.length} quan sát</p>
        {[...preview.data.snapshot.work.map(workTitle), ...preview.data.snapshot.reviews.map((row) => row.itemName ?? 'Vật chưa xác minh')]
          .map((label, index) => <p key={index} className="text-muted-foreground">{label}</p>)}
      </div>}
      <WorkPersonField ws={ws} label="Người bàn giao" value={outgoing} onChange={setOutgoing} />
      <WorkPersonField ws={ws} label="Người nhận ca" value={incoming} onChange={setIncoming} />
      <TextareaField name="note" label="Ghi chú khi giao ca" maxLength={1000} rows={3} />
    </DialogForm>
  </FormDialog>
}

function changedRows(before: ShiftSnapshot | undefined, after: ShiftSnapshot) {
  if (!before) return []
  const labels = (snapshot: ShiftSnapshot) => new Map([
    ...snapshot.work.map((row) => [`work-${row.work.id}`, { name: workTitle(row), value: JSON.stringify(row) }] as const),
    ...snapshot.reviews.map((row) => [`review-${row.id}`, { name: row.itemName ?? 'Vật chưa xác minh', value: JSON.stringify(row) }] as const),
  ])
  const old = labels(before)
  const next = labels(after)
  return [...new Set([...old.keys(), ...next.keys()])].flatMap((key) =>
    old.get(key)?.value === next.get(key)?.value ? [] : [next.get(key)?.name ?? old.get(key)?.name ?? key])
}

function ShiftNoteDialog({ ws, id, onClose }: { ws: string; id: string; onClose: () => void }) {
  const client = useQueryClient()
  const [person, setPerson] = useState<PersonSummary | null>(null)
  const save = useMutation({
    mutationFn: annotateShiftHandoff.bind(null, ws, id),
    onSuccess: (packet) => { client.setQueryData(['shift-handoffs', ws, id], packet); onClose() },
  })
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const note = String(new FormData(event.currentTarget).get('note') ?? '').trim()
    if (person && note) save.mutate({ actorId: person.id, note })
  }
  return <FormDialog open onOpenChange={(open) => !open && onClose()} title="Bổ sung sau chốt">
    <DialogForm onSubmit={submit} onCancel={onClose} submitLabel="Ghi bổ sung" pending={save.isPending} disabled={!person}
      errors={save.error ? [(save.error as ApiError).detail] : []}>
      <WorkPersonField ws={ws} label="Người ghi nhận" value={person} onChange={setPerson} />
      <TextField name="note" label="Nội dung bổ sung" maxLength={1000} required />
    </DialogForm>
  </FormDialog>
}
