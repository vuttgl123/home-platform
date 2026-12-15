import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState, type ComponentProps, type FormEvent } from 'react'
import { Link } from 'react-router'

import { refreshAfterWrites, type ApiError } from '@/api'
import { ToneBadge } from '@/components/data/ToneBadge'
import { ErrorState } from '@/components/feedback/ErrorState'
import { CheckField } from '@/components/form/CheckField'
import { DialogForm } from '@/components/form/DialogForm'
import { FormDialog } from '@/components/form/FormDialog'
import { SelectField } from '@/components/form/SelectField'
import { TextareaField } from '@/components/form/TextareaField'
import { TextField } from '@/components/form/TextField'
import { InfoCard, InfoList } from '@/components/page/InfoCard'
import { Button } from '@/components/ui/button'
import { PersonField, formData, localInputTime, useReports } from '@/features/room-operations'
import { todayInBusinessZone } from '@/lib/dates'
import { formatDate, formatDateTime } from '@/lib/format'
import { formatMoney } from '@/lib/money'

import type { WorkView } from './api'
import { useOutsourcedRepair } from './outsourcedRepairApi'
import { changeWarrantyCase, createWarrantyCase, saveWarrantyTerms, warrantyKey, type useRepairWarranty,
  type WarrantyCaseDetail, type WarrantyChange, type WarrantyTermsInput, type WarrantyView } from './repairWarrantyApi'

type Action = WarrantyChange['action']
type Selection = ComponentProps<typeof PersonField>['value']
type Intent = { mode: 'terms' | 'intake' } | { mode: 'action'; action: Action; detail: WarrantyCaseDetail }
const actions: Record<Action, string> = {
  INTAKE: 'Ghi nhận tái phát', CLASSIFY: 'Phân loại và giao xử lý', ADD_REPORT: 'Gắn thêm phản ánh', CONTACT: 'Ghi giờ báo nhà cung cấp',
  UPDATE: 'Cập nhật hoặc bàn giao theo dõi', DECIDE: 'Ghi kết quả bảo hành', PLAN_SPEND: 'Mở duyệt chi phát sinh',
  BOOK: 'Xác nhận lịch khắc phục', FINISHED: 'Báo đã khắc phục', EMERGENCY_FINISHED: 'Ghi ca khẩn đã khắc phục',
  INSPECT_FAIL: 'Kiểm tra chưa đạt', INSPECT_PASS: 'Nghiệm thu bảo hành đạt', DISMISS: 'Kết thúc ca báo nhầm hoặc trùng',
  REVIEW_ORIGINAL_COST: 'Giao rà lại khoản chi gốc',
}
const stageLabels = {
  VERIFYING: 'Chờ xác minh', WAITING_VENDOR: 'Chờ nhà cung cấp', REPAIRING: 'Đang khắc phục',
  INSPECTING: 'Chờ nghiệm thu', CLOSED: 'Đã kết thúc', DISMISSED: 'Đã kết thúc do nhầm hoặc trùng',
}
const eligibilityLabels = {
  IN_PERIOD: 'Trong khoảng bảo hành', OUTSIDE_PERIOD: 'Ngoài khoảng bảo hành',
  NEEDS_EVIDENCE: 'Cần xác minh căn cứ', NO_WARRANTY: 'Nhà cung cấp xác nhận không có bảo hành',
}
const coverageLabels = {
  FULL: 'Nhận bảo hành toàn bộ', PARTIAL: 'Nhận bảo hành một phần', REFUSED: 'Nhà cung cấp từ chối',
  EXPIRED: 'Hết hạn theo điều khoản', IN_HOUSE: 'Đơn vị tự xử lý',
}
const termsLabels = { CONFIRMED: 'Có điều khoản bảo hành', UNCONFIRMED: 'Chưa có căn cứ', NONE: 'Không có bảo hành' }
const classificationLabels = { ORIGINAL_FAULT: 'Lỗi cũ chưa khắc phục dứt điểm', NEW_OCCURRENCE: 'Đợt tái phát sau nghiệm thu' }
const deadlineLabels = { DETECTED: 'Ngày phát hiện', NOTIFIED: 'Ngày báo nhà cung cấp' }
const options = (labels: Record<string, string>) => Object.entries(labels).map(([value, label]) => ({ value, label }))
const linkClass = 'text-primary underline-offset-4 hover:underline'

export function RepairWarrantyPanel({ ws, row, query, initialReport, onClearReport }: {
  ws: string; row: WorkView; query: ReturnType<typeof useRepairWarranty>; initialReport?: string; onClearReport: () => void
}) {
  const [chosen, setChosen] = useState<Intent | null>(null)
  const view = query.data
  const terms = view?.terms?.[0]
  const incidentList = (view?.cases ?? []) as WarrantyCaseDetail[]
  const canIntake = view?.inspectionSequence != null
  const intent = chosen ?? (initialReport && canIntake ? { mode: 'intake' as const } : null)
  if (!canIntake && incidentList.length === 0 && !query.error) return null
  function close() { setChosen(null); if (initialReport) onClearReport() }
  return <div id="bao-hanh">
    <InfoCard title="Bảo hành sau sửa chữa" actions={canIntake && <div className="flex flex-wrap gap-2">
      <Button variant="outline" onClick={() => setChosen({ mode: 'terms' })}>{terms ? 'Cập nhật điều khoản' : 'Ghi điều khoản'}</Button>
      <Button variant="outline" onClick={() => setChosen({ mode: 'intake' })}>{actions.INTAKE}</Button>
    </div>}>
      {query.error && <ErrorState error={query.error as ApiError} onRetry={() => void query.refetch()} />}
      {canIntake && <InfoList rows={[
        { label: 'Điều khoản gần nhất', value: terms?.status ? termsLabels[terms.status] : 'Chưa ghi điều khoản' },
        { label: 'Nhà cung cấp', value: terms?.vendor ?? view?.vendor },
        { label: 'Hạng mục bảo hành', value: terms?.scope },
        { label: 'Hạn bảo hành', value: terms?.endsOn && formatDate(terms.endsOn) },
        { label: 'Mốc xét hạn', value: terms?.deadlineBasis && deadlineLabels[terms.deadlineBasis] },
        { label: 'Căn cứ', value: terms?.reference },
      ]} />}
      {(view?.terms?.length ?? 0) > 1 && <details className="text-sm">
        <summary className="cursor-pointer font-medium">Lịch sử điều khoản</summary>
        <ul className="mt-2 space-y-1">{view?.terms?.map((term) => <li key={term.revision}>
          <p>Phiên bản {term.revision} · {term.actorName} · {term.recordedAt && formatDateTime(term.recordedAt)}</p>
          <p className="supporting-text">{term.vendor} · {term.scope ?? term.reference}
            {term.endsOn && ` · Đến hết ${formatDate(term.endsOn)}`}
            {term.deadlineBasis && ` · Xét theo ${deadlineLabels[term.deadlineBasis].toLowerCase()}`}</p>
          {term.scope && <p className="supporting-text">{term.reference}</p>}
        </li>)}</ul>
      </details>}
      {incidentList.map((detail) => <Incident key={detail.incident.id} ws={ws} detail={detail} pageWork={row.work.id}
        onAction={(action) => setChosen({ mode: 'action', action, detail })} />)}
    </InfoCard>
    {intent && view && <FormDialog title={intent.mode === 'action' ? actions[intent.action]
      : intent.mode === 'terms' ? 'Ghi điều khoản bảo hành' : actions.INTAKE} open onOpenChange={(open) => { if (!open) close() }}>
      <WarrantyForm ws={ws} row={row} view={view} initialReport={initialReport} intent={intent} onClose={close}
        onReload={() => void query.refetch()} />
    </FormDialog>}
  </div>
}

function Incident({ ws, detail, pageWork, onAction }: {
  ws: string; detail: WarrantyCaseDetail; pageWork: string; onAction: (action: Action) => void
}) {
  const incident = detail.incident
  const { stage, coverage, workId, spendWorkId } = incident
  const closed = stage === 'CLOSED' || stage === 'DISMISSED'
  const button = (action: Action) => <Button size="sm" variant="outline" onClick={() => onAction(action)}>{actions[action]}</Button>
  const relatedReports = detail.reports ?? []
  const roomQuery = `/w/${ws}/room-operations?view=suspensions&place=${incident.placeId}`
  return <article className="space-y-3 border-t pt-3">
    <div className="flex flex-wrap items-center gap-2">
      <h3 className="font-medium">{incident.fault}</h3><ToneBadge tone={stage === 'CLOSED' ? 'success' : 'neutral'}>{stageLabels[stage]}</ToneBadge>
    </div>
    <InfoList rows={[
      { label: 'Phát hiện', value: incident.detectedAt && formatDateTime(incident.detectedAt) },
      { label: 'Người báo', value: detail.reporterName },
      { label: 'Người theo dõi', value: detail.ownerName },
      { label: 'Mốc cập nhật', value: incident.reviewAt && formatDateTime(incident.reviewAt) },
      { label: 'Căn cứ xét hạn', value: detail.eligibility && eligibilityLabels[detail.eligibility] },
      { label: 'Phạm vi bảo hành khi tiếp nhận', value: detail.terms?.scope },
      { label: 'Điều khoản áp dụng', value: detail.terms?.reference },
      { label: 'Kết quả bảo hành', value: coverage && coverageLabels[coverage] },
      { label: 'Báo nhà cung cấp lần đầu', value: incident.notifiedAt && formatDateTime(incident.notifiedAt) },
      { label: 'Lịch khắc phục', value: incident.appointmentAt && formatDateTime(incident.appointmentAt) },
    ]} />
    <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
      {incident.sourceWorkId !== pageWork && <Link className={linkClass} to={`/w/${ws}/work/${incident.sourceWorkId}#bao-hanh`}>Lần sửa gốc</Link>}
      {workId && workId !== pageWork && workId !== incident.sourceWorkId
        && <Link className={linkClass} to={`/w/${ws}/work/${workId}`}>Việc khắc phục</Link>}
      {spendWorkId && <Link className={linkClass} to={`/w/${ws}/work/${spendWorkId}#sua-thue-ngoai`}>Báo giá và duyệt chi phát sinh</Link>}
      {relatedReports.map((id, index) => <Link key={id} className={linkClass}
        to={`/w/${ws}/room-operations/reports/${id}`}>Mở phản ánh{relatedReports.length > 1 ? ` ${index + 1}` : ''}</Link>)}
      {incident.blocksHandover && incident.placeId && <Link className={linkClass} to={roomQuery}>Tạm ngưng và mở lại phòng</Link>}
      {incident.blocksHandover && incident.placeId && <Link className={linkClass}
        to={`/w/${ws}/stay-waitlist?room=${incident.placeId}`}>Rà danh sách chờ</Link>}
    </div>
    <div className="flex flex-wrap gap-2">
      {!closed && <>{button('ADD_REPORT')}{button('UPDATE')}{button('CONTACT')}</>}
      {stage === 'VERIFYING' && <>{button('CLASSIFY')}{button('DISMISS')}</>}
      {stage === 'WAITING_VENDOR' && button('DECIDE')}
      {stage === 'WAITING_VENDOR' && coverage !== 'FULL' && !spendWorkId && button('PLAN_SPEND')}
      {(stage === 'WAITING_VENDOR' || stage === 'REPAIRING') && coverage && button('BOOK')}
      {stage === 'REPAIRING' && button('FINISHED')}
      {(stage === 'WAITING_VENDOR' || stage === 'REPAIRING') && button('EMERGENCY_FINISHED')}
      {stage === 'INSPECTING' && <>{button('INSPECT_FAIL')}{button('INSPECT_PASS')}</>}
      {incident.classification === 'ORIGINAL_FAULT' && button('REVIEW_ORIGINAL_COST')}
    </div>
    {stage === 'WAITING_VENDOR' && coverage && coverage !== 'FULL' && !spendWorkId
      && <p className="supporting-text">Nếu đơn vị phải trả thêm, mở duyệt chi trước khi xác nhận lịch.</p>}
    <details className="text-sm">
      <summary className="cursor-pointer font-medium">Lịch sử xử lý</summary>
      <ul className="mt-2 space-y-2">{detail.events?.map((event) => <li key={event.sequence}>
        <p className="font-medium">{event.action && actions[event.action]} · {event.actorName}</p>
        <p className="supporting-text">{event.occurredAt && formatDateTime(event.occurredAt)} · {event.note}</p>
        {event.notifiedAt && <p className="supporting-text">Giờ báo {formatDateTime(event.notifiedAt)}</p>}
        {event.appointmentAt && <p className="supporting-text">Giờ hẹn {formatDateTime(event.appointmentAt)}</p>}
      </li>)}</ul>
    </details>
  </article>
}

function WarrantyForm({ ws, row, view, intent, initialReport, onClose, onReload }: {
  ws: string; row: WorkView; view: WarrantyView; intent: Intent; initialReport?: string; onClose: () => void; onReload: () => void
}) {
  const client = useQueryClient()
  const terms = view.terms?.[0]
  const detail = intent.mode === 'action' ? intent.detail : null
  const incident = detail?.incident
  const action = intent.mode === 'action' ? intent.action : null
  const intake = intent.mode === 'intake'
  const enteringTerms = intent.mode === 'terms'
  const [actor, setActor] = useState<Selection>(null)
  const [reporter, setReporter] = useState<Selection>(null)
  const [owner, setOwner] = useState<Selection>(() => {
    if (incident?.ownerId && detail?.ownerName) return { id: incident.ownerId, name: detail.ownerName }
    return row.work.assigneeId && row.assigneeName ? { id: row.work.assigneeId, name: row.assigneeName } : null
  })
  const [message, setMessage] = useState('')
  const [termsStatus, setTermsStatus] = useState<WarrantyTermsInput['status']>(terms?.status ?? 'CONFIRMED')
  const [classification, setClassification] = useState<WarrantyChange['classification']>('NEW_OCCURRENCE')
  const [blocks, setBlocks] = useState(true)
  const originatingWork = incident?.sourceWorkId ?? row.work.id
  const needsBookingQuote = action === 'BOOK' && Boolean(incident?.spendWorkId)
  const spending = useOutsourcedRepair(ws, incident?.spendWorkId ?? '', needsBookingQuote)
  const repair = spending.data?.repair
  const approved = repair?.quotes?.find((quote) => quote.revision === repair.approvedQuote)
  const save = useMutation({ mutationFn: (send: () => Promise<WarrantyView>) => send(),
    onSuccess: (result) => {
      if (originatingWork === row.work.id) client.setQueryData(warrantyKey(ws, row.work.id), result)
      refreshAfterWrites(client)
      onClose()
    } })
  const error = save.error as ApiError | null
  const mustDescribeWork = (action === 'CLASSIFY' && classification === 'NEW_OCCURRENCE')
    || (action === 'PLAN_SPEND' && incident?.classification === 'ORIGINAL_FAULT')

  function submit(event: FormEvent<HTMLFormElement>) {
    const values = formData(event)
    if (!values) return
    if (!actor || (intake && (!reporter || !owner))) { setMessage('Chọn đủ người thực hiện, người báo và người theo dõi khi tiếp nhận.'); return }
    if (needsBookingQuote && approved?.revision == null) { setMessage('Duyệt báo giá phát sinh trước khi xác nhận lịch.'); return }
    setMessage('')
    const text = (name: string) => values.text(name) || undefined
    const note = values.text('note')
    if (enteringTerms && view.inspectionSequence != null) {
      save.mutate(() => saveWarrantyTerms(ws, row.work.id, { version: terms?.revision ?? 0, inspectionSequence: view.inspectionSequence!,
        status: termsStatus, vendor: text('vendor'), contact: text('contact'), scope: text('scope'), startsOn: text('startsOn'),
        endsOn: text('endsOn'), deadlineBasis: text('deadlineBasis') as WarrantyTermsInput['deadlineBasis'], reference: note, actorId: actor.id }))
    } else if (intake && reporter && owner && view.inspectionSequence != null) {
      const detectedAt = values.instant('detectedAt')
      const reviewAt = values.instant('reviewAt')
      if (!detectedAt || !reviewAt) return
      save.mutate(() => createWarrantyCase(ws, row.work.id, { inspectionSequence: view.inspectionSequence!,
        fault: values.text('fault'), note, actorId: actor.id, reporterId: reporter.id, ownerId: owner.id, blocksHandover: blocks,
        reportId: text('reportId'), detectedAt, reviewAt }))
    } else if (action && incident) {
      save.mutate(() => changeWarrantyCase(ws, incident.sourceWorkId, incident.id, { action, version: incident.version, actorId: actor.id,
        note, classification: action === 'CLASSIFY' ? classification : undefined, ownerId: action === 'UPDATE' ? owner?.id : undefined,
        reportId: text('reportId'), coverage: text('coverage') as WarrantyChange['coverage'], quoteRevision: approved?.revision,
        notifiedAt: values.instant('notifiedAt'), reviewAt: values.instant('reviewAt'), appointmentAt: values.instant('appointmentAt'),
        dueOn: text('dueOn'), expectedResult: text('expectedResult') }))
    }
  }

  return <DialogForm submitLabel={action ? actions[action] : enteringTerms ? 'Lưu điều khoản' : actions.INTAKE}
    pending={save.isPending} onSubmit={submit} onCancel={onClose}
    errors={[message, error?.isVersionConflict ? '' : error?.detail ?? ''].filter(Boolean)}
    conflict={error?.isVersionConflict ? { isReloading: false, onReload: () => { save.reset(); onReload(); onClose() } } : null}>
    <PersonField ws={ws} label="Người thực hiện" value={actor} onChange={setActor} />
    {enteringTerms && <>
      <SelectField label="Tình trạng bảo hành" value={termsStatus}
        onChange={(event) => setTermsStatus(event.target.value as WarrantyTermsInput['status'])} options={options(termsLabels)} />
      <TextField name="vendor" label="Nhà cung cấp" defaultValue={terms?.vendor ?? view.vendor ?? ''} required={termsStatus === 'CONFIRMED'} maxLength={200} />
      <TextField name="contact" label="Cách liên hệ" defaultValue={terms?.contact ?? view.contact ?? ''} required={termsStatus === 'CONFIRMED'} maxLength={300} />
      {termsStatus === 'CONFIRMED' && <>
        <TextareaField name="scope" label="Hạng mục được bảo hành" defaultValue={terms?.scope ?? ''} maxLength={500} rows={2} required />
        <TextField name="startsOn" label="Ngày bắt đầu" type="date" defaultValue={terms?.startsOn ?? todayInBusinessZone()} required />
        <TextField name="endsOn" label="Có hiệu lực đến hết ngày" type="date" defaultValue={terms?.endsOn ?? ''} required />
        <SelectField name="deadlineBasis" label="Mốc xét hạn" defaultValue={terms?.deadlineBasis ?? 'NOTIFIED'} options={options(deadlineLabels)} />
      </>}
    </>}
    {intake && <>
      <PersonField ws={ws} label="Người báo" value={reporter} onChange={setReporter} />
      <TextField name="fault" label="Vị trí hoặc hạng mục tái phát" maxLength={160} required />
      <TextField name="detectedAt" label="Giờ phát hiện" type="datetime-local" defaultValue={localInputTime()} required />
      <CheckField label="Ảnh hưởng bàn giao phòng" checked={blocks} onChange={setBlocks} />
    </>}
    {(intake || action === 'UPDATE') && <PersonField ws={ws} label="Người phụ trách theo dõi" value={owner} onChange={setOwner} />}
    {(intake || action === 'ADD_REPORT') && <ReportField ws={ws} place={row.placeId ?? undefined}
      selected={initialReport} required={action === 'ADD_REPORT'} />}
    {action === 'CLASSIFY' && <SelectField label="Phân loại" value={classification}
      options={options(classificationLabels)} onChange={(event) => setClassification(event.target.value as WarrantyChange['classification'])} />}
    {action === 'DECIDE' && <SelectField name="coverage" label="Kết quả của nhà cung cấp" options={options(coverageLabels)} />}
    {action === 'CONTACT' && <TextField name="notifiedAt" label="Giờ báo nhà cung cấp" type="datetime-local"
      defaultValue={localInputTime()} required />}
    {(intake || action === 'CONTACT' || action === 'UPDATE' || action === 'DECIDE' || action === 'INSPECT_FAIL')
      && <TextField name="reviewAt" label="Mốc cập nhật tiếp theo" type="datetime-local" required={intake} />}
    {(mustDescribeWork || action === 'REVIEW_ORIGINAL_COST') && <TextField name="dueOn" label="Hạn xử lý" type="date"
      defaultValue={todayInBusinessZone()} required />}
    {mustDescribeWork && <TextareaField name="expectedResult" label="Kết quả cần kiểm tra" maxLength={500} rows={2} required />}
    {action === 'BOOK' && <TextField name="appointmentAt" label="Giờ hẹn đã xác nhận" type="datetime-local" required />}
    {needsBookingQuote && <p className="supporting-text">{approved?.amount != null
      ? `Báo giá đã duyệt phiên bản ${approved.revision} · ${formatMoney(approved.amount)}` : 'Cần duyệt báo giá phát sinh trước khi xác nhận lịch.'}</p>}
    <TextareaField name="note" label={enteringTerms ? 'Căn cứ thỏa thuận' : 'Hiện trạng, kết quả hoặc căn cứ'}
      defaultValue={enteringTerms ? terms?.reference ?? '' : ''} maxLength={500} required rows={3} />
  </DialogForm>
}

function ReportField({ ws, place, selected, required }: { ws: string; place?: string; selected?: string; required: boolean }) {
  const list = useReports(ws, place, true)
  const [value, setValue] = useState(selected ?? '')
  const choices = list.items.map((report) => ({ value: report.id, label: `${report.reporterName} · ${report.description.slice(0, 100)}` }))
  if (selected && !choices.some((item) => item.value === selected)) choices.unshift({ value: selected, label: 'Phản ánh đang mở' })
  return <>
    <SelectField name="reportId" label="Phản ánh liên quan" value={value} onChange={(event) => setValue(event.target.value)} required={required}
      options={[{ value: '', label: 'Chọn phản ánh' }, ...choices]} />
    {list.hasMore && <Button type="button" variant="outline" onClick={list.loadMore} disabled={list.isLoadingMore}>Tải thêm phản ánh</Button>}
  </>
}
