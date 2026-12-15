import { useQuery } from '@tanstack/react-query'
import { useState, type ReactNode } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'

import { registry, unwrap, workspaceHeaders, type ApiError } from '@/api'
import { ButtonLink } from '@/components/common/ButtonLink'
import { CursorListView } from '@/components/data/CursorListView'
import { MetadataList } from '@/components/data/MetadataList'
import { RowList } from '@/components/data/RowList'
import { ToneBadge } from '@/components/data/ToneBadge'
import { ErrorState } from '@/components/feedback/ErrorState'
import { CheckField } from '@/components/form/CheckField'
import { FormDialog } from '@/components/form/FormDialog'
import { PageHeader } from '@/components/page/PageHeader'
import { RecordView } from '@/components/page/RecordView'
import { Section } from '@/components/page/Section'
import { Stack } from '@/components/page/Stack'
import { Button } from '@/components/ui/button'
import { usePerson } from '@/features/people'
import { usePlace } from '@/features/places'
import { WorkPlaceFilter } from '@/features/work'
import { todayInBusinessZone } from '@/lib/dates'
import { formatDate, formatDateTime } from '@/lib/format'
import { isId } from '@/lib/ids'
import { useScheduleReturn } from '@/lib/operation-navigation'

import { useReport, useReports, useSuspension, useSuspensions, type OperationEvent, type ReportDetail, type SuspensionDetail } from './api'
import { NewReportDialog, ReportActionDialog } from './ReportDialogs'
import { NewSuspensionDialog, SuspensionActionDialog } from './SuspensionDialogs'
import { channelLabels, rangeLabel, reportActions, reportLabels, severityLabels, suspensionActions, suspensionLabel } from './values'

const root = (ws: string) => `/w/${ws}/room-operations`
const reportPath = (ws: string, id: string) => `${root(ws)}/reports/${id}`
const suspensionPath = (ws: string, id: string) => `${root(ws)}/suspensions/${id}`
const linkClass = 'inline-flex min-h-8 items-center text-primary underline-offset-4 hover:underline'
const stayRange = (start: string, end?: string | null) => end ? `${formatDate(start)} – ${formatDate(end)}` : `Từ ${formatDate(start)}`

export function RoomOperationsPage() {
  const { workspaceId: ws = '' } = useParams()
  const [params, setParams] = useSearchParams()
  const placeId = idParam(params, 'place')
  const reporterId = idParam(params, 'person')
  const stayId = idParam(params, 'stay')
  const view = params.get('view') === 'suspensions' ? 'suspensions' : 'reports'
  const dialog = params.get('new')
  const history = params.get('history') === '1'
  const place = usePlace(ws, dialog ? placeId : undefined)
  const reporter = usePerson(ws, dialog === 'report' ? reporterId : undefined)
  const waitingForRoom = Boolean(placeId && place.isPending)
  const waitingForReporter = Boolean(reporterId && reporter.isPending)
  function update(key: string, value?: string | null) {
    setParams((old) => {
      const next = new URLSearchParams(old)
      if (value) next.set(key, value)
      else next.delete(key)
      if (key === 'new' && !value) { next.delete('person'); next.delete('stay') }
      return next
    })
  }
  return <Stack>
    <PageHeader title="Phản ánh và tạm ngưng xếp chỗ" actions={<Button onClick={() => update('new', view === 'reports' ? 'report' : 'suspension')}>
      {view === 'reports' ? 'Ghi phản ánh' : 'Lập quyết định tạm ngưng'}
    </Button>} />
    <div className="flex flex-wrap items-center gap-2" aria-label="Danh sách vận hành phòng">
      <Button variant={view === 'reports' ? 'secondary' : 'outline'} aria-pressed={view === 'reports'} onClick={() => update('view')}>Phản ánh</Button>
      <Button variant={view === 'suspensions' ? 'secondary' : 'outline'} aria-pressed={view === 'suspensions'} onClick={() => update('view', 'suspensions')}>Tạm ngưng xếp chỗ</Button>
    </div>
    <div className="flex flex-wrap items-end gap-4">
      <WorkPlaceFilter ws={ws} id={placeId} onChange={(value) => update('place', value)} />
      <CheckField label="Hiện hồ sơ đã kết thúc" checked={history} onChange={(checked) => update('history', checked ? '1' : undefined)} />
    </div>
    {view === 'reports' ? <ReportList ws={ws} placeId={placeId} history={history} /> : <SuspensionList ws={ws} placeId={placeId} history={history} />}
    {dialog === 'report' && !waitingForRoom && !waitingForReporter && <NewReportDialog ws={ws}
      initialRoom={place.data ? { id: place.data.id, name: place.data.name } : placeId ? { id: placeId, name: 'Phòng đã chọn' } : null}
      initialReporter={reporter.data ? { id: reporter.data.id, name: reporter.data.fullName } : reporterId ? { id: reporterId, name: 'Người ở đã chọn' } : null}
      initialStay={stayId} onClose={() => update('new')} />}
    {dialog === 'suspension' && !waitingForRoom && <NewSuspensionDialog ws={ws} room={place.data ? { id: place.data.id, name: place.data.name }
      : placeId ? { id: placeId, name: 'Phòng đã chọn' } : null} onClose={() => update('new')} />}
  </Stack>
}

function idParam(params: URLSearchParams, key: string) {
  const value = params.get(key)
  return isId(value) ? value : undefined
}

function ReportList({ ws, placeId, history }: { ws: string; placeId?: string; history: boolean }) {
  return <CursorListView list={useReports(ws, placeId, history)} empty="Chưa có phản ánh trong danh sách này">
    {(rows) => <Records rows={rows} render={(row) => <div className="grid gap-1">
      <div className="flex flex-wrap items-center gap-2">
        <Link className={linkClass} to={reportPath(ws, row.id)}>{`${row.reporterName} · ${row.placeName ?? 'Chờ xác minh phòng'}`}</Link>
        <ToneBadge tone={row.status === 'CLOSED' ? 'success' : row.severity === 'URGENT' ? 'warning' : 'info'}>{reportLabels[row.status]}</ToneBadge>
        {row.status !== 'CLOSED' && row.nextUpdateAt && Date.parse(row.nextUpdateAt) < Date.now() && <ToneBadge tone="danger">Quá hẹn cập nhật</ToneBadge>}
      </div>
      <p className="line-clamp-2 text-sm">{row.description}</p>
      <MetadataList items={[row.ownerName, `Nhận ${formatDateTime(row.receivedAt)}`, row.status !== 'CLOSED' && row.nextUpdateAt
        ? `Hẹn cập nhật ${formatDateTime(row.nextUpdateAt)}` : null]} />
    </div>} />}
  </CursorListView>
}

function SuspensionList({ ws, placeId, history }: { ws: string; placeId?: string; history: boolean }) {
  const today = todayInBusinessZone()
  return <CursorListView list={useSuspensions(ws, placeId, history)} empty="Chưa có quyết định tạm ngưng trong danh sách này">
    {(rows) => <Records rows={rows} render={(row) => <div className="grid gap-1">
      <div className="flex flex-wrap items-center gap-2">
        <Link className={linkClass} to={suspensionPath(ws, row.id)}>{row.placeName}</Link>
        <ToneBadge tone={row.state === 'RELEASED' ? 'success' : row.state === 'CANCELLED' ? 'neutral' : 'warning'}>{suspensionLabel(row, today)}</ToneBadge>
        {(row.state === 'TEMPORARY' || row.state === 'CONFIRMED') && Date.parse(row.reviewAt) < Date.now()
          && <ToneBadge tone="danger">Quá mốc xem lại</ToneBadge>}
      </div>
      <p className="line-clamp-2 text-sm">{row.reason}</p>
      <MetadataList items={[rangeLabel(row.startsOn, row.expectedThrough), row.ownerName, `Xem lại ${formatDateTime(row.reviewAt)}`]} />
    </div>} />}
  </CursorListView>
}

export function ResidentReportPage() {
  const { workspaceId: ws = '', id } = useParams()
  const query = useReport(ws, id)
  return <RecordView id={id} query={query} notFound={{ description: 'Phản ánh này không có trong không gian.', homeHref: root(ws) }}>
    {(detail) => <ReportView key={detail.report.id} ws={ws} detail={detail} reload={() => { void query.refetch() }} />}
  </RecordView>
}

function ReportView({ ws, detail, reload }: { ws: string; detail: ReportDetail; reload: () => void }) {
  const [dialog, setDialog] = useState<'action' | 'suspension' | 'warranty' | null>(null)
  const { report, work, suspensions } = detail
  const room = report.placeId && report.placeName ? { id: report.placeId, name: report.placeName } : null
  return <Stack>
    <PageHeader title={`Phản ánh của ${report.reporterName}`} description={room?.name ?? 'Chờ xác minh phòng'} actions={<>
      <ButtonLink variant="outline" to={root(ws)}>Danh sách phản ánh</ButtonLink>
      {room && report.status !== 'CLOSED' && !suspensions.some((row) => row.state === 'CONFIRMED' || row.state === 'TEMPORARY') &&
        <Button variant="outline" onClick={() => setDialog('suspension')}>Tạm ngưng xếp chỗ</Button>}
      <Button onClick={() => setDialog('action')}>{report.status === 'CLOSED' ? 'Mở lại' : 'Cập nhật phản ánh'}</Button>
    </>} />
    <Section title="Tiếp nhận và phản hồi">
      <div className="flex flex-wrap gap-2"><ToneBadge tone="info">{reportLabels[report.status]}</ToneBadge>
        <ToneBadge tone={report.severity === 'URGENT' ? 'warning' : 'neutral'}>{severityLabels[report.severity]}</ToneBadge></div>
      <p className="max-w-prose whitespace-pre-wrap break-words text-sm">{report.description}</p>
      <MetadataList items={[`Nhận ${formatDateTime(report.receivedAt)} · ${channelLabels[report.channel]}`,
        report.observedAt ? `Người ở ghi nhận ${formatDateTime(report.observedAt)}` : null, `Đầu mối ${report.ownerName}`,
        report.proposedOwnerName ? `Chờ ${report.proposedOwnerName} tiếp nhận` : null,
        report.status !== 'CLOSED' && report.nextUpdateAt ? `Hẹn cập nhật ${formatDateTime(report.nextUpdateAt)}` : null,
        report.replyOutcome === 'NOTIFIED' ? 'Đã thông báo' : report.replyOutcome === 'UNREACHABLE' ? 'Không liên lạc được' : null]} />
      {report.occupancyId && <Link to={`/w/${ws}/stays/${report.occupancyId}`} className={linkClass}>Mở lượt cư trú</Link>}
    </Section>
    <Section title="Việc xử lý" actions={room && <Button variant="outline" onClick={() => setDialog('warranty')}>Ghi tái phát từ lần sửa trước</Button>}>
      {work.length ? <Records rows={work} render={(row) => <div>
        <Link className={linkClass} to={`/w/${ws}/work/${row.id}`}>{row.title}</Link>
        <MetadataList items={[row.assigneeName, `Hạn ${formatDate(row.dueOn)}`, row.status === 'DONE' ? 'Đã xong'
          : row.status === 'NOT_APPLICABLE' ? 'Không còn áp dụng' : 'Còn theo dõi']} />
      </div>} /> : <p className="text-sm text-muted-foreground">Chưa có việc liên quan</p>}
    </Section>
    {suspensions.length > 0 && <Section title="Quyết định tạm ngưng">
      <Records rows={suspensions} render={(row) => <Link className={linkClass} to={suspensionPath(ws, row.id)}>
        {`${suspensionLabel(row, todayInBusinessZone())} · ${rangeLabel(row.startsOn, row.expectedThrough)}`}
      </Link>} />
    </Section>}
    <History events={detail.events} />
    {dialog === 'action' && <ReportActionDialog ws={ws} detail={detail} onClose={() => setDialog(null)} onReload={() => { setDialog(null); reload() }} />}
    {dialog === 'suspension' && <NewSuspensionDialog ws={ws} room={room} reportId={report.id} onClose={() => setDialog(null)} />}
    {dialog === 'warranty' && room && <WarrantySourceDialog ws={ws} place={room.id} report={report.id} onClose={() => setDialog(null)} />}
  </Stack>
}

function WarrantySourceDialog({ ws, place, report, onClose }: { ws: string; place: string; report: string; onClose: () => void }) {
  const sources = useQuery({ queryKey: ['repair-warranty-sources', ws, place], meta: { refreshAfterWrites: true },
    queryFn: () => unwrap(registry.GET('/places/{id}/repair-warranty/sources', {
      params: { header: workspaceHeaders(ws), path: { id: place } },
    })) })
  return <FormDialog title="Chọn lần sửa đã nghiệm thu" open onOpenChange={(open) => { if (!open) onClose() }}>
    {sources.isPending && <p role="status" className="supporting-text">Đang tải lần sửa đã nghiệm thu…</p>}
    {sources.error && <ErrorState error={sources.error as ApiError} onRetry={() => void sources.refetch()} />}
    {sources.isSuccess && !sources.data.length && <p className="supporting-text">Phòng này chưa có lần sửa thuê ngoài đã nghiệm thu.</p>}
    <ul className="space-y-2">{sources.data?.map((source) => <li key={source.workId}>
      <Link className={linkClass} to={`/w/${ws}/work/${source.workId}?recurrenceReport=${report}#bao-hanh`}>{source.title}</Link>
      {source.resolvedOn && <MetadataList items={[`Nghiệm thu ${formatDate(source.resolvedOn)}`]} />}
    </li>)}</ul>
  </FormDialog>
}

export function RoomSuspensionPage() {
  const { workspaceId: ws = '', id } = useParams()
  const query = useSuspension(ws, id)
  return <RecordView id={id} query={query} notFound={{ description: 'Quyết định này không có trong không gian.', homeHref: root(ws) }}>
    {(detail) => <SuspensionView key={detail.suspension.id} ws={ws} detail={detail} reload={() => { void query.refetch() }} />}
  </RecordView>
}

function SuspensionView({ ws, detail, reload }: { ws: string; detail: SuspensionDetail; reload: () => void }) {
  const [editing, setEditing] = useState(false)
  const row = detail.suspension
  const today = todayInBusinessZone()
  const calendar = useScheduleReturn(ws)
  const active = detail.affected.filter((stay) => stay.restriction)
  const planned = active.filter((stay) => stay.stage === 'PLANNED')
  const living = active.filter((stay) => stay.stage !== 'PLANNED')
  const handled = detail.affected.filter((stay) => !stay.restriction)
  const open = row.state === 'CONFIRMED' || row.state === 'TEMPORARY'
  return <Stack>
    <PageHeader title={`Tạm ngưng xếp chỗ · ${row.placeName}`} actions={<>
      <ButtonLink variant="outline" to={calendar ?? `${root(ws)}?view=suspensions`}>{calendar ? 'Về lịch bàn giao' : 'Danh sách tạm ngưng'}</ButtonLink>
      {open && <Button onClick={() => setEditing(true)}>Cập nhật quyết định</Button>}
    </>} />
    <Section title="Hiệu lực">
      <div><ToneBadge tone={open ? 'warning' : row.state === 'RELEASED' ? 'success' : 'neutral'}>{suspensionLabel(row, today)}</ToneBadge></div>
      <p className="max-w-prose whitespace-pre-wrap break-words text-sm">{row.reason}</p>
      <MetadataList items={[rangeLabel(row.startsOn, row.expectedThrough), `Người theo dõi ${row.ownerName}`,
        open ? `Xem lại ${formatDateTime(row.reviewAt)}` : row.closedAt ? `Kết thúc ${formatDateTime(row.closedAt)}` : null]} />
      <div className="flex flex-wrap gap-3"><Link className={linkClass} to={`/w/${ws}/places/${row.placeId}#ban-giao`}>Mở phòng và điều kiện chuẩn bị</Link>
        <Link className={linkClass} to={`/w/${ws}/stay-waitlist?room=${row.placeId}`}>Rà danh sách chờ của phòng</Link>
        {row.reportId && <Link className={linkClass} to={reportPath(ws, row.reportId)}>Mở phản ánh liên quan</Link>}</div>
    </Section>
    {open && <Section title="Lượt chờ nhận cần rà soát">
      {planned.length ? <Records rows={planned} render={(stay) => <div className="flex flex-wrap items-center justify-between gap-2">
        <div><Link className={linkClass} to={`/w/${ws}/stays/${stay.id}`}>{stay.personName}</Link>
          <MetadataList items={[stayRange(stay.startDate, stay.endDate), stay.previousId ? 'Lượt chuyển đến' : null]} /></div>
        <ToneBadge tone={stay.restriction === 'BLOCKED' ? 'warning' : 'info'}>
          {stay.restriction === 'BLOCKED' ? 'Cần điều phối' : 'Chờ kiểm tra mở lại'}
        </ToneBadge>
      </div>} /> : <p className="text-sm text-muted-foreground">Chưa có lượt chờ nhận bị ảnh hưởng</p>}
    </Section>}
    {open && living.length > 0 && <Section title="Người đang ở cần kiểm tra ảnh hưởng">
      <Records rows={living} render={(stay) => <Link className={linkClass} to={`/w/${ws}/stays/${stay.id}`}>
        {`${stay.personName} · ${stayRange(stay.startDate, stay.endDate)}`}
      </Link>} />
    </Section>}
    {handled.length > 0 && <Section title="Lịch sử các lượt bị ảnh hưởng">
      <Records rows={handled} render={(stay) => <div>
        <Link className={linkClass} to={`/w/${ws}/stays/${stay.id}`}>{stay.personName}</Link>
        <MetadataList items={[
          stay.originalStart ? `Lịch lúc ghi nhận ${stayRange(stay.originalStart, stay.originalEnd)}` : null,
          stay.stage === 'CANCELLED' ? 'Đã hủy lượt' : stay.stage === 'ENDED' ? 'Đã trả chỗ'
            : stay.stage === 'DELETED' ? 'Đã xóa lượt' : `Lịch hiện hành ${stay.placeName ?? ''} · ${stayRange(stay.startDate, stay.endDate)}`,
        ]} />
      </div>} />
    </Section>}
    <History events={detail.events} />
    {editing && <SuspensionActionDialog ws={ws} row={row} onClose={() => setEditing(false)} onReload={() => { setEditing(false); reload() }} />}
  </Stack>
}

const eventLabels: Record<string, string> = { ...reportActions, ...suspensionActions, RECEIVE: 'Tiếp nhận phản ánh', CREATE: 'Lập quyết định tạm ngưng', TEMPORARY: 'Tạm chặn chờ xác minh' }

function History({ events }: { events: OperationEvent[] }) {
  if (!events.length) return null
  return <Section title="Lịch sử xử lý">
    <Records rows={events} render={(event) => <div className="grid gap-1">
      <h3 className="text-sm font-medium">{eventLabels[event.action] ?? event.action}</h3>
      <p className="whitespace-pre-wrap break-words text-sm">{event.note}</p>
      <MetadataList items={[event.actorName, formatDateTime(event.at), event.action === 'RESCHEDULE' || event.action === 'CONFIRM' ?
        `${event.oldExpectedThrough ? formatDate(event.oldExpectedThrough) : 'Chưa rõ ngày mở'} → ${event.newExpectedThrough ? formatDate(event.newExpectedThrough) : 'Chưa rõ ngày mở'}` : null]} />
    </div>} />
  </Section>
}

function Records<T extends { id: string }>({ rows, render }: { rows: T[]; render: (row: T) => ReactNode }) {
  return <RowList>{rows.map((row) => <li key={row.id} className="min-w-0 px-4 py-2.5">{render(row)}</li>)}</RowList>
}
