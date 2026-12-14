import { Link, useLocation, useParams, useSearchParams } from 'react-router'
import { useState } from 'react'

import { useCursorList } from '@/api'
import { ButtonLink } from '@/components/common/ButtonLink'
import { CursorListView } from '@/components/data/CursorListView'
import { FilterBar } from '@/components/data/FilterBar'
import { RowList } from '@/components/data/RowList'
import { ToneBadge } from '@/components/data/ToneBadge'
import { TextField } from '@/components/form/TextField'
import { PageHeader } from '@/components/page/PageHeader'
import { Section } from '@/components/page/Section'
import { Stack } from '@/components/page/Stack'
import { Button } from '@/components/ui/button'
import { CONDITION, listPendingReviews } from '@/features/inventory'
import { usePlace } from '@/features/places'
import { blocksHandover, listWork, WorkPlaceFilter, workTitle, WORK_STATUS, type WorkView } from '@/features/work'
import { todayInBusinessZone } from '@/lib/dates'
import { formatDate, formatDateTime } from '@/lib/format'
import { isId } from '@/lib/ids'
import { operationReturn, useOperationAnchor } from '@/lib/operation-navigation'

import { FinalizeShiftDialog, ShiftHistory, ShiftPacketView } from './ShiftArchive'

const WORK_LANES = [
  { name: 'Cản bàn giao', contains: blocksHandover, empty: 'Không có việc đang cản bàn giao.' },
  { name: 'Chờ tiếp nhận', contains: (row: WorkView) => !blocksHandover(row) && Boolean(row.work.proposedAssigneeId), empty: 'Không có việc chờ tiếp nhận.' },
  { name: 'Việc còn mở đến ngày đã chọn', contains: (row: WorkView) => !blocksHandover(row) && !row.work.proposedAssigneeId, empty: 'Không có việc đến hạn còn mở.' },
]

function validDay(value: string | null): value is string {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value)
}

export function ShiftPage() {
  const { workspaceId: ws = '' } = useParams()
  const { pathname, search } = useLocation()
  const [params, setParams] = useSearchParams()
  const day = params.get('date')
  const place = params.get('place')
  const packetId = params.get('packet')
  const history = params.get('view') === 'history' || isId(packetId)
  const [finalizing, setFinalizing] = useState(false)
  const shiftOn = validDay(day) ? day : todayInBusinessZone()
  const placeId = isId(place) ? place : undefined
  const location = usePlace(ws, placeId)
  const work = useCursorList({
    queryKey: ['work-items', ws, 'shift', shiftOn, placeId],
    fetchPage: (cursor) => listWork(ws, { shiftOn, placeId }, cursor),
    enabled: !history, meta: { refreshAfterWrites: true },
  })
  const reviews = useCursorList({
    queryKey: ['inventories', ws, 'review-queue', shiftOn, placeId],
    fetchPage: (cursor) => listPendingReviews(ws, shiftOn, placeId, cursor),
    enabled: !history, meta: { refreshAfterWrites: true },
  })
  useOperationAnchor(work.items)
  useOperationAnchor(reviews.items)
  function update(key: string, value: string | null) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }
  function showHistory(show: boolean, packet?: string) {
    const next = new URLSearchParams(params)
    if (show) next.set('view', 'history')
    else next.delete('view')
    if (packet) next.set('packet', packet)
    else next.delete('packet')
    setParams(next)
  }
  return <Stack>
    <PageHeader title="Giao ca" description={history ? undefined : 'Theo dõi tình trạng hiện hành, với ngày đã chọn làm mốc lọc hạn việc và quan sát.'}
      actions={<ButtonLink to={`/w/${ws}/work${placeId ? `?place=${placeId}` : ''}`} variant="outline">Việc hôm nay</ButtonLink>} />
    <div className="flex flex-wrap gap-2" role="group" aria-label="Chế độ giao ca">
      <Button variant={history ? 'outline' : 'default'} aria-pressed={!history} onClick={() => showHistory(false)}>Theo dõi hiện tại</Button>
      <Button variant={history ? 'default' : 'outline'} aria-pressed={history} onClick={() => showHistory(true)}>Ca đã chốt</Button>
      {!history && <Button variant="outline" onClick={() => setFinalizing(true)}>Chốt giao ca</Button>}
    </div>
    {isId(packetId) ? <>
      <div><Button variant="outline" onClick={() => showHistory(true)}>Về danh sách ca đã chốt</Button></div>
      <ShiftPacketView ws={ws} id={packetId} />
    </> : <>
    <div className="flex flex-wrap items-end gap-3">
      <div className="w-full sm:w-56">
        <TextField label="Ngày giao ca" type="date" value={history && !validDay(day) ? '' : shiftOn} onChange={(event) => update('date', event.target.value)} />
        {history && !validDay(day) && <p className="mt-1 text-xs text-muted-foreground">Đang xem tất cả ngày</p>}
      </div>
      <div className="[&_[data-layout=bar]]:items-end">
        <FilterBar activeCount={placeId ? 1 : 0} onClear={() => update('place', null)}>
          <div className="md:w-64"><WorkPlaceFilter ws={ws} id={placeId} onChange={(id) => update('place', id)} /></div>
        </FilterBar>
      </div>
    </div>
    {location.data && <div><ToneBadge tone="info">{location.data.name}</ToneBadge></div>}
    {history ? <ShiftHistory ws={ws} scope={{ shiftOn: validDay(day) ? day : undefined, placeId }} open={(id) => showHistory(true, id)} /> : <>
    <CursorListView list={work} empty={<div className="space-y-4">{WORK_LANES.map(({ name, empty }) =>
      <Section key={name} title={name}><p className="text-sm text-muted-foreground">{empty}</p></Section>)}</div>}>
      {(rows) => <div className="space-y-4">{WORK_LANES.map(({ name, contains, empty }) => {
        const matches = rows.filter(contains)
        return <Section key={name} title={name}>
          {matches.length ? <RowList>{matches.map((row) => <ShiftWork key={row.work.id} ws={ws} row={row}
            state={operationReturn(pathname, search, `work-${row.work.id}`)} />)}</RowList>
            : <p className="text-sm text-muted-foreground">{work.hasMore ? 'Chưa có trong phần đã tải.' : empty}</p>}
        </Section>
      })}</div>}
    </CursorListView>
    <Section title="Quan sát chờ đối chiếu">
      <CursorListView list={reviews} empty="Không có quan sát chờ đối chiếu.">
        {(rows) => <RowList>{rows.map((row) => {
          const anchor = `pending-${row.id}`
          return <li key={row.id} id={anchor} className="scroll-mt-16 space-y-1 px-4 py-3 text-sm">
            <Link className="inline-flex min-h-7 items-center font-medium hover:underline" to={`/w/${ws}/inventories/${row.inventoryId}?room=${row.placeId}#observation-${row.id}`}
              state={operationReturn(pathname, search, anchor)}>{row.itemName ?? 'Vật chưa xác minh'}</Link>
            <p className="text-muted-foreground">{row.placeName} · {row.inventoryName} · {CONDITION[row.condition]}{row.quantity != null ? ` · SL ${row.quantity}` : ''}</p>
            <p>Người đối chiếu {row.managerName ?? 'Chưa xác định'} · Ghi nhận {formatDateTime(row.observedAt)}{row.inspectorName && ` bởi ${row.inspectorName}`}</p>
            {row.note && <p className="break-words text-muted-foreground">{row.note}</p>}
          </li>
        })}</RowList>}
      </CursorListView>
    </Section>
    </>}
    </>}
    {finalizing && <FinalizeShiftDialog ws={ws} scope={{ shiftOn, placeId }} onClose={() => setFinalizing(false)} onSaved={(packet) => {
      setFinalizing(false)
      showHistory(true, packet.summary.id)
    }} />}
  </Stack>
}

function ShiftWork({ ws, row, state }: { ws: string; row: WorkView; state: { operationFrom: string } }) {
  const work = row.work
  const title = workTitle(row)
  const nextStep = row.proposedAssigneeName ? `${row.proposedAssigneeName} xác nhận tiếp nhận`
    : work.status === 'VERIFY' ? 'Xác nhận kết quả' : work.nextStep ?? work.expectedResult
  const evidenceHref = row.evidenceInventoryId && `/w/${ws}/inventories/${row.evidenceInventoryId}${row.evidencePlaceId ? `?room=${row.evidencePlaceId}` : ''}${row.evidenceDecisionId ? `#decision-${row.evidenceDecisionId}` : ''}`
  return <li id={`work-${work.id}`} className="scroll-mt-16 space-y-2 px-4 py-3 text-sm">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <Link className="inline-flex min-h-7 items-center font-medium hover:underline" to={`/w/${ws}/work/${work.id}`} state={state}>{title}</Link>
      <span className="flex flex-wrap gap-1.5">
        <ToneBadge tone="neutral">{WORK_STATUS[work.status]}</ToneBadge>
        {row.overdue && <ToneBadge tone="warning">Quá hạn</ToneBadge>}
        {row.proposedAssigneeName && <ToneBadge tone="info">Chờ {row.proposedAssigneeName} tiếp nhận</ToneBadge>}
      </span>
    </div>
    <p className="text-muted-foreground">{[row.placeName, row.assigneeName ?? 'Chưa phân công', `Hạn ${formatDate(work.dueOn)}`].filter(Boolean).join(' · ')}</p>
    {row.evidenceNote && <p className="break-words">Căn cứ gần nhất · {row.evidenceNote}
      {row.evidenceAt && <span className="text-muted-foreground"> · {formatDateTime(row.evidenceAt)}{row.evidenceActor && ` · ${row.evidenceActor}`}</span>}
    </p>}
    {evidenceHref && <Link className="inline-flex min-h-8 items-center font-medium text-primary hover:underline" to={evidenceHref} state={state}>Xem phiếu kiểm kê</Link>}
    {nextStep !== title && <p>Bước tiếp theo · {nextStep}</p>}
  </li>
}
