import { useQuery } from '@tanstack/react-query'
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react'
import { useId } from 'react'
import { Link, useLocation, useParams, useSearchParams } from 'react-router'

import { registry, unwrap, workspaceHeaders, type ApiError, type Present, type RegistrySchemas } from '@/api'
import { FilterBar } from '@/components/data/FilterBar'
import { MetadataList } from '@/components/data/MetadataList'
import { QueryListView } from '@/components/data/QueryListView'
import { RowList } from '@/components/data/RowList'
import { ToneBadge } from '@/components/data/ToneBadge'
import { SelectField } from '@/components/form/SelectField'
import { TextField } from '@/components/form/TextField'
import { PageHeader } from '@/components/page/PageHeader'
import { Section } from '@/components/page/Section'
import { Stack } from '@/components/page/Stack'
import { Button } from '@/components/ui/button'
import { remainingCapacityText, usePlace } from '@/features/places'
import { WorkPlaceFilter } from '@/features/work'
import { addDays, todayInBusinessZone } from '@/lib/dates'
import { formatDate, formatDateTime, formatNumber } from '@/lib/format'
import { isId } from '@/lib/ids'
import { operationReturn, useOperationAnchor } from '@/lib/operation-navigation'

import { HandoverViewMenu } from './HandoverViews'

type ScheduleRow = Present<RegistrySchemas['ScheduleRow'], 'stayId' | 'placeId' | 'placeName' | 'personName' | 'kind' | 'day'>

const LABEL: Record<string, string> = { ARRIVAL: 'Nhận chỗ', RETURN: 'Trả chỗ', TRANSFER_IN: 'Chuyển đến', TRANSFER_OUT: 'Chuyển đi' }
const DIRECTIONS = [
  { value: '', label: 'Mọi lượt' }, { value: 'ARRIVAL', label: 'Nhận chỗ' },
  { value: 'RETURN', label: 'Trả chỗ' }, { value: 'TRANSFER', label: 'Chuyển phòng' },
]

const ATTENTION = [
  { key: 'prep', label: 'Chỗ cần chuẩn bị', matches: needsPreparation },
  { key: 'suspension', label: 'Tạm ngưng xếp chỗ', matches: (row: ScheduleRow) => (row.suspensions?.length ?? 0) > 0 },
  { key: 'overdue', label: 'Điều kiện quá hạn', matches: hasOverduePrep },
  { key: 'capacity', label: 'Vượt sức chứa', matches: (row: ScheduleRow) => row.free != null && row.free < 0 },
] as const

type AttentionFilter = (typeof ATTENTION)[number]['key']

function calendarDate(value: string | null, fallback: string) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return fallback
  const parsed = Date.parse(`${value}T00:00:00Z`)
  return Number.isNaN(parsed) || new Date(parsed).toISOString().slice(0, 10) !== value ? fallback : value
}

export function HandoverSchedulePage() {
  const { workspaceId: ws = '' } = useParams()
  const { pathname, search } = useLocation()
  const [params, setParams] = useSearchParams()
  const today = todayInBusinessZone()
  const from = calendarDate(params.get('from'), today)
  const days = params.get('days') === '14' ? 14 : params.get('days') === '7' ? 7 : params.get('days') === '1' ? 1 : 2
  const queryDays = days === 1 ? 2 : days
  const place = params.get('place')
  const placeId = isId(place) ? place : undefined
  const direction = params.get('kind') ?? ''
  const selected = ATTENTION.filter(({ key }) => params.get(key) === '1')
  const location = usePlace(ws, placeId)
  const query = useQuery<ScheduleRow[], ApiError>({
    queryKey: ['handover-schedule', ws, from, queryDays, placeId],
    queryFn: async () => await unwrap(registry.GET('/handover-schedule', {
      params: { header: workspaceHeaders(ws), query: { from, days: queryDays, placeId } },
    })) as ScheduleRow[],
    meta: { refreshAfterWrites: true },
  })
  function update(key: string, value: string | null) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }
  function showAttention(key: AttentionFilter | null) {
    const next = new URLSearchParams(params)
    ATTENTION.forEach(({ key }) => next.delete(key))
    if (key && !(selected.length === 1 && selected[0].key === key)) next.set(key, '1')
    setParams(next, { replace: true })
  }
  const inScope = query.data?.filter((row) => (days !== 1 || row.day === from)
    && (!direction || row.kind === direction || (direction === 'TRANSFER' && row.kind.startsWith('TRANSFER'))))
  const filtered = selected.length ? inScope?.filter((row) => pendingArrival(row) && selected.every(({ matches }) => matches(row))) : inScope
  useOperationAnchor(filtered ?? [])
  return <Stack>
    <PageHeader title="Lịch bàn giao" description="Số chỗ theo ngày đã tính các lượt đang ở và các lượt đã xếp lịch." actions={<HandoverViewMenu ws={ws} />} />
    <div className="flex flex-wrap items-end gap-x-4 gap-y-3">
      <div className="min-w-0 basis-full sm:basis-52"><TextField label="Ngày bắt đầu" type="date" value={from} onChange={(event) => update('from', event.target.value)} /></div>
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" size="icon" aria-label="Kỳ trước" onClick={() => update('from', addDays(from, -days))}><ChevronLeftIcon aria-hidden /></Button>
        <Button variant="outline" onClick={() => update('from', today)}>Hôm nay</Button>
        <Button variant="outline" size="icon" aria-label="Kỳ sau" onClick={() => update('from', addDays(from, days))}><ChevronRightIcon aria-hidden /></Button>
      </div>
      <div className="w-44 max-w-full"><SelectField label="Khoảng xem" value={String(days)} options={[{ value: '1', label: '1 ngày' }, { value: '2', label: '2 ngày' }, { value: '7', label: '7 ngày' }, { value: '14', label: '14 ngày' }]}
        onChange={(event) => update('days', event.target.value)} /></div>
    </div>
    <FilterBar activeCount={[direction, placeId].filter(Boolean).length + selected.length}
      onClear={() => setParams({ from, days: String(days) }, { replace: true })}>
      <div className="md:w-56"><WorkPlaceFilter ws={ws} id={placeId} onChange={(id) => update('place', id)} /></div>
      <div className="md:w-40"><SelectField label="Loại bàn giao" value={direction} options={DIRECTIONS} onChange={(event) => update('kind', event.target.value)} /></div>
    </FilterBar>
    <div className="border-b pb-3"><MetadataList items={[days === 1 ? formatDate(from) : `${formatDate(from)} – ${formatDate(addDays(from, days - 1))}`, location.data?.name]} /></div>
    {inScope && !query.error && <ScheduleOverview rows={inScope} active={selected.map(({ key }) => key)} onChange={showAttention} />}
    <QueryListView query={{ ...query, data: filtered }} empty="Không có lượt bàn giao trong khoảng đã chọn.">
      {(rows) => {
        const groups = new Map<string, ScheduleRow[]>()
        for (const row of rows) {
          const sameDay = groups.get(row.day) ?? []
          sameDay.push(row)
          groups.set(row.day, sameDay)
        }
        return <div className="space-y-6">{Array.from(groups, ([day, entries]) =>
          <Section key={day} title={day === today ? `Hôm nay · ${formatDate(day)}` : day === addDays(today, 1) ? `Ngày mai · ${formatDate(day)}` : formatDate(day)}>
            <RowList>{(days <= 2 ? entries.toSorted((a, b) => schedulePriority(b) - schedulePriority(a)) : entries).map((row) => {
              const anchor = `schedule-${row.stayId}-${row.kind}`
              return <ScheduleEntry key={anchor} ws={ws} row={row} anchor={anchor} returnState={operationReturn(pathname, search, anchor)} />
            })}</RowList>
          </Section>)}</div>
      }}
    </QueryListView>
  </Stack>
}

function ScheduleOverview({ rows, active, onChange }: {
  rows: ScheduleRow[]; active: AttentionFilter[]; onChange: (key: AttentionFilter | null) => void
}) {
  const id = useId()
  const arrivals = rows.filter(pendingArrival)
  return <div className="flex flex-wrap gap-2" role="group" aria-label="Tóm tắt lượt bàn giao">
    <Button variant={active.length === 0 ? 'secondary' : 'outline'} aria-pressed={active.length === 0} onClick={() => onChange(null)}
      aria-label="Mọi lượt" aria-describedby={`${id}-all`}>
      Mọi lượt <span id={`${id}-all`} className="tabular-nums">{formatNumber(rows.length)} lượt</span>
    </Button>
    {ATTENTION.map(({ key, label, matches }) => {
      const selected = active.includes(key)
      return <Button key={key} variant={selected ? 'secondary' : 'outline'} aria-pressed={selected} onClick={() => onChange(key)}
        aria-label={label} aria-describedby={`${id}-${key}`}>
        {label} <span id={`${id}-${key}`} className="tabular-nums">{formatNumber(arrivals.filter(matches).length)} lượt</span>
      </Button>
    })}
  </div>
}

function schedulePriority(row: ScheduleRow) {
  if (!pendingArrival(row)) return 0
  if (row.suspensions?.some((hold) => hold.restriction === 'BLOCKED')) return 5
  if (hasOverduePrep(row)) return 4
  const blocked = needsPreparation(row)
  if (blocked && row.free != null && row.free < 0) return 3
  if (blocked || (row.free != null && row.free < 0)) return 2
  return row.free == null ? 1 : 0
}

function needsPreparation(row: ScheduleRow) {
  return Boolean(row.needsPrep) || (row.checklistRemaining ?? 0) > 0
}

function hasOverduePrep(row: ScheduleRow) {
  return row.blockers?.some((blocker) => (blocker.overdueDays ?? 0) > 0) ?? false
}

function isArrival(row: ScheduleRow) {
  return row.kind === 'ARRIVAL' || row.kind === 'TRANSFER_IN'
}

function pendingArrival(row: ScheduleRow) {
  return isArrival(row) && row.stage === 'PLANNED' && !row.confirmedAt
}

function ScheduleEntry({ ws, row, anchor, returnState }: { ws: string; row: ScheduleRow; anchor: string; returnState: { operationFrom: string } }) {
  const stay = `/w/${ws}/stays/${row.stayId}`
  const arrival = isArrival(row)
  const remaining = arrival ? row.checklistRemaining ?? 0 : 0
  return <li id={anchor} className="grid scroll-mt-16 gap-3 px-4 py-4 sm:px-5">
    <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
      <h3 className="record-title min-w-0 flex-1 basis-52"><Link className="inline-block min-h-7 underline-offset-4 hover:text-primary hover:underline" to={stay} state={returnState}>
        {row.personName}{' · '}<span className="supporting-text font-normal">{row.placeName}</span>
      </Link></h3>
      <ToneBadge tone={row.confirmedAt ? 'success' : 'info'}>{LABEL[row.kind] ?? row.kind}</ToneBadge>
    </div>
    <MetadataList items={[`Dự kiến ${row.planned ? formatDate(row.planned) : 'chưa có ngày'}`,
      row.handedOn ? `Thực tế ${formatDate(row.handedOn)}${row.handedTime ? ` ${row.handedTime}` : ''}` : undefined,
      row.reportedAt ? `Báo đã dọn ${formatDateTime(row.reportedAt)}` : undefined,
      row.confirmedAt ? `Xác nhận ${formatDateTime(row.confirmedAt)}` : undefined]} />
    <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-1.5 text-sm leading-relaxed">
      <ToneBadge tone={row.free != null && row.free < 0 ? 'warning' : 'neutral'}>Sau khi tính lịch · {remainingCapacityText(row.free)}</ToneBadge>
      {row.needsPrep ? <Link className="inline-flex min-h-7 items-center font-medium text-primary underline-offset-4 hover:underline" to={`/w/${ws}/places/${row.placeId}#ban-giao`} state={returnState}>Cần chuẩn bị</Link>
        : arrival && remaining === 0 && <ToneBadge tone="success">{row.suspensions?.length ? 'Đã chuẩn bị' : 'Sẵn sàng bàn giao'}</ToneBadge>}
      {remaining > 0 && <Link className="inline-flex min-h-7 items-center font-medium text-primary underline-offset-4 hover:underline" to={`${stay}#kiem-tra-phong`} state={returnState}>
        Còn {remaining} mục bắt buộc
      </Link>}
      {row.suspensions?.map((hold) => <Link key={hold.id} className="inline-flex min-h-7 items-center gap-1.5 font-medium underline-offset-4 hover:underline"
        to={`/w/${ws}/room-operations/suspensions/${hold.id}`} state={returnState}>
        <ToneBadge tone={hold.restriction === 'BLOCKED' ? 'warning' : 'info'}>
          {hold.restriction === 'BLOCKED' ? 'Tạm ngưng xếp chỗ' : 'Chờ kiểm tra mở lại'}
        </ToneBadge>
        <span className="text-sm">{hold.reason}</span>
      </Link>)}
      {arrival && row.stage === 'PLANNED' && <Link className="inline-flex min-h-7 items-center font-medium text-primary underline-offset-4 hover:underline" to={stay} state={{ ...returnState, rescheduleFromCalendar: true }}>Dời lịch</Link>}
      {row.relatedStayId && <Link className="inline-flex min-h-7 items-center font-medium text-primary underline-offset-4 hover:underline" to={`/w/${ws}/stays/${row.relatedStayId}`} state={returnState}>Lượt chuyển liên quan</Link>}
    </div>
    {arrival && row.stage === 'PLANNED' && Boolean(row.blockers?.length) && <ul aria-label="Việc cản bàn giao" className="grid gap-2 border-s-2 border-warning/50 ps-3">
      {row.blockers?.map((blocker) => <li key={blocker.id} className="space-y-1">
        <Link className="record-note inline-flex min-h-7 items-center font-medium text-primary underline-offset-4 hover:underline"
          to={blocker.workId ? `/w/${ws}/work/${blocker.workId}` : `/w/${ws}/work?source=${encodeURIComponent(`PLACE_PREP:${blocker.id}`)}`}
          state={returnState}>{blocker.reason}</Link>
        {(blocker.overdueDays ?? 0) > 0 && <ToneBadge tone="danger" className="ms-2">Quá hạn {blocker.overdueDays} ngày</ToneBadge>}
        <MetadataList items={[blocker.assigneeName ?? 'Chưa phân công', blocker.dueOn ? `Hạn ${formatDate(blocker.dueOn)}` : 'Chưa có hạn',
          blocker.updatedAt ? `Cập nhật ${formatDateTime(blocker.updatedAt)}` : undefined]} />
      </li>)}
    </ul>}
  </li>
}
