import { useQuery } from '@tanstack/react-query'
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react'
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
import { usePlace } from '@/features/places'
import { WorkPlaceFilter } from '@/features/work'
import { addDays, todayInBusinessZone } from '@/lib/dates'
import { formatDate, formatDateTime } from '@/lib/format'
import { isId } from '@/lib/ids'
import { operationReturn, useOperationAnchor } from '@/lib/operation-navigation'

type ScheduleRow = Present<RegistrySchemas['ScheduleRow'], 'stayId' | 'placeId' | 'placeName' | 'personName' | 'kind' | 'day'>

const LABEL: Record<string, string> = { ARRIVAL: 'Nhận chỗ', RETURN: 'Trả chỗ', TRANSFER_IN: 'Chuyển đến', TRANSFER_OUT: 'Chuyển đi' }
const DIRECTIONS = [
  { value: '', label: 'Mọi lượt' }, { value: 'ARRIVAL', label: 'Nhận chỗ' },
  { value: 'RETURN', label: 'Trả chỗ' }, { value: 'TRANSFER', label: 'Chuyển phòng' },
]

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
  const days = params.get('days') === '14' ? 14 : 7
  const place = params.get('place')
  const placeId = isId(place) ? place : undefined
  const direction = params.get('kind') ?? ''
  const onlyPrep = params.get('prep') === '1'
  const location = usePlace(ws, placeId)
  const query = useQuery<ScheduleRow[], ApiError>({
    queryKey: ['handover-schedule', ws, from, days, placeId],
    queryFn: async () => await unwrap(registry.GET('/handover-schedule', {
      params: { header: workspaceHeaders(ws), query: { from, days, placeId } },
    })) as ScheduleRow[],
    meta: { refreshAfterWrites: true },
  })
  function update(key: string, value: string | null) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }
  const filtered = query.data?.filter((row) => (!onlyPrep || row.needsPrep)
    && (!direction || row.kind === direction || (direction === 'TRANSFER' && row.kind.startsWith('TRANSFER'))))
  useOperationAnchor(filtered ?? [])
  return <Stack>
    <PageHeader title="Lịch bàn giao" description="Nhận chỗ, trả chỗ và chuyển phòng theo ngày." />
    <div className="flex flex-wrap items-end gap-x-4 gap-y-3">
      <div className="min-w-0 basis-full sm:basis-52"><TextField label="Ngày bắt đầu" type="date" value={from} onChange={(event) => update('from', event.target.value)} /></div>
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" size="icon" aria-label="Kỳ trước" onClick={() => update('from', addDays(from, -days))}><ChevronLeftIcon aria-hidden /></Button>
        <Button variant="outline" onClick={() => update('from', today)}>Hôm nay</Button>
        <Button variant="outline" size="icon" aria-label="Kỳ sau" onClick={() => update('from', addDays(from, days))}><ChevronRightIcon aria-hidden /></Button>
      </div>
      <div className="w-32 max-w-full"><SelectField label="Khoảng xem" value={String(days)} options={[{ value: '7', label: '7 ngày' }, { value: '14', label: '14 ngày' }]}
        onChange={(event) => update('days', event.target.value)} /></div>
    </div>
    <FilterBar activeCount={[direction, onlyPrep, placeId].filter(Boolean).length}
      onClear={() => setParams({ from, days: String(days) }, { replace: true })}>
      <div className="md:w-56"><WorkPlaceFilter ws={ws} id={placeId} onChange={(id) => update('place', id)} /></div>
      <div className="md:w-40"><SelectField label="Loại bàn giao" value={direction} options={DIRECTIONS} onChange={(event) => update('kind', event.target.value)} /></div>
      <Button variant={onlyPrep ? 'default' : 'outline'} aria-pressed={onlyPrep} onClick={() => update('prep', onlyPrep ? null : '1')}>Chỗ cần chuẩn bị</Button>
    </FilterBar>
    <div className="border-b pb-3"><MetadataList items={[`${formatDate(from)} – ${formatDate(addDays(from, days - 1))}`, location.data?.name]} /></div>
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
            <RowList>{entries.map((row) => {
              const anchor = `schedule-${row.stayId}-${row.kind}`
              return <ScheduleEntry key={anchor} ws={ws} row={row} anchor={anchor} returnState={operationReturn(pathname, search, anchor)} />
            })}</RowList>
          </Section>)}</div>
      }}
    </QueryListView>
  </Stack>
}

function ScheduleEntry({ ws, row, anchor, returnState }: { ws: string; row: ScheduleRow; anchor: string; returnState: { operationFrom: string } }) {
  const stay = `/w/${ws}/stays/${row.stayId}`
  const arrival = row.kind === 'ARRIVAL' || row.kind === 'TRANSFER_IN'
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
      <ToneBadge tone={row.free != null && row.free < 0 ? 'warning' : 'neutral'}>{row.free == null ? 'Chưa có sức chứa'
        : row.free < 0 ? `Vượt ${Math.abs(row.free)} chỗ trong ngày` : `Còn ${row.free} chỗ trong ngày`}</ToneBadge>
      {row.needsPrep ? <Link className="inline-flex min-h-7 items-center font-medium text-primary underline-offset-4 hover:underline" to={`/w/${ws}/places/${row.placeId}#ban-giao`} state={returnState}>Cần chuẩn bị</Link>
        : arrival && <ToneBadge tone="success">Sẵn sàng bàn giao</ToneBadge>}
      {arrival && row.stage === 'PLANNED' && <Link className="inline-flex min-h-7 items-center font-medium text-primary underline-offset-4 hover:underline" to={stay} state={{ ...returnState, rescheduleFromCalendar: true }}>Dời lịch</Link>}
      {row.relatedStayId && <Link className="inline-flex min-h-7 items-center font-medium text-primary underline-offset-4 hover:underline" to={`/w/${ws}/stays/${row.relatedStayId}`} state={returnState}>Lượt chuyển liên quan</Link>}
    </div>
  </li>
}
