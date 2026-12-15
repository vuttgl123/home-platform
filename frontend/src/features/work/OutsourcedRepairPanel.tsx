import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState, type ComponentProps, type FormEvent } from 'react'

import { refreshAfterWrites, type ApiError } from '@/api'
import { ToneBadge } from '@/components/data/ToneBadge'
import { ErrorState } from '@/components/feedback/ErrorState'
import { DialogForm } from '@/components/form/DialogForm'
import { FormDialog } from '@/components/form/FormDialog'
import { TextareaField } from '@/components/form/TextareaField'
import { TextField } from '@/components/form/TextField'
import { InfoCard, InfoList } from '@/components/page/InfoCard'
import { Button } from '@/components/ui/button'
import { PersonField, formData, localInputTime } from '@/features/room-operations'
import { todayInBusinessZone } from '@/lib/dates'
import { formatDate, formatDateTime } from '@/lib/format'
import { BAD_MONEY, formatMoney, parseMoneyText } from '@/lib/money'
import { reviewLabels } from '@/lib/repair-cost-review'

import type { WorkView } from './api'
import { changeRepair, repairKey, type useOutsourcedRepair, type Repair, type RepairChange, type RepairQuote } from './outsourcedRepairApi'

type Action = RepairChange['action']
type Selection = ComponentProps<typeof PersonField>['value']
type Intent = { action: Action; quoteRevision?: number }
const actionLabels: Record<Action, string> = {
  START: 'Mở hồ sơ thuê ngoài', ADD_QUOTE: 'Thêm báo giá', SELECT_QUOTE: 'Đề nghị duyệt',
  APPROVE: 'Duyệt báo giá', DECLINE: 'Từ chối báo giá', BOOK: 'Xác nhận lịch sửa', CLEAR_BOOKING: 'Hủy lịch hẹn',
  PROGRESS: 'Ghi tiến độ', FINISHED: 'Ghi nhà cung cấp báo xong', EMERGENCY_FINISHED: 'Ghi ca khẩn đã sửa',
  INSPECT_PASS: 'Nghiệm thu đạt', INSPECT_FAIL: 'Yêu cầu làm lại', CANCEL: 'Hủy thuê ngoài',
  REOPEN: 'Mở lại để sửa tiếp', WARRANTY_REOPEN: 'Mở lại để xử lý bảo hành',
  FOLLOW_UP_COST: 'Giao theo dõi khoản chi', RECONCILE: 'Xác nhận đối soát',
  COST_EXCEPTION: 'Ghi kết quả ngoại lệ',
}
const stageLabels: Record<Repair['stage'], string> = {
  ASSESSING: 'Đang khảo sát', APPROVED: 'Đã duyệt · Chờ đặt lịch', BOOKED: 'Đã đặt sửa',
  VERIFYING: 'Chờ nghiệm thu', REWORK: 'Cần làm lại', ACCEPTED: 'Nghiệm thu đạt', CANCELLED: 'Đã hủy thuê ngoài',
}

export function OutsourcedRepairPanel({ ws, row, query, warranty }: {
  ws: string
  row: WorkView
  query: ReturnType<typeof useOutsourcedRepair>
  warranty?: 'quotes' | 'managed'
}) {
  const [intent, setIntent] = useState<Intent | null>(null)
  const repair = query.data?.repair as Repair | undefined
  const canStart = !warranty && row.work.status !== 'DONE' && row.work.status !== 'NOT_APPLICABLE'
  return <div id="sua-thue-ngoai">
    <InfoCard title="Sửa chữa thuê ngoài" actions={query.isSuccess && !repair && canStart
      && <Button variant="outline" onClick={() => setIntent({ action: 'START' })}>{actionLabels.START}</Button>}>
      {query.isPending && <p role="status" className="supporting-text">Đang tải hồ sơ thuê ngoài…</p>}
      {query.error && <ErrorState error={query.error as ApiError} onRetry={() => void query.refetch()} />}
      {repair && <RepairSummary repair={repair} onAction={setIntent} warranty={warranty} />}
      {query.isSuccess && !repair && <p className="supporting-text">Chưa có hồ sơ thuê ngoài cho việc này.</p>}
    </InfoCard>
    {intent && <FormDialog title={actionLabels[intent.action]} open onOpenChange={(open) => { if (!open) setIntent(null) }}>
      <RepairForm ws={ws} row={row} repair={repair} intent={intent} onClose={() => setIntent(null)}
        onReload={() => void query.refetch()} />
    </FormDialog>}
  </div>
}

function RepairSummary({ repair, onAction, warranty }: { repair: Repair; onAction: (intent: Intent) => void; warranty?: 'quotes' | 'managed' }) {
  const { stage, review } = repair
  const quotes = (repair.quotes ?? []) as RepairQuote[]
  const approved = quotes.find((quote) => quote.revision === repair.approvedQuote)
  const selected = quotes.find((quote) => quote.revision === repair.selectedQuote)
  const closed = stage === 'ACCEPTED' || stage === 'CANCELLED'
  const canQuote = !closed && warranty !== 'managed'
  const emergencyInspection = stage === 'VERIFYING' && repair.events?.find(
    (event) => event.action === 'FINISHED' || event.action === 'EMERGENCY_FINISHED',
  )?.action === 'EMERGENCY_FINISHED'
  const button = (action: Action, quoteRevision?: number, label = actionLabels[action]) =>
    <Button variant="outline" size="sm" onClick={() => onAction({ action, quoteRevision })}>{label}</Button>
  return <div className="space-y-4">
    <InfoList rows={[
      { label: 'Trạng thái sửa chữa', value: <ToneBadge tone={stage === 'ACCEPTED' ? 'success' : stage === 'REWORK' ? 'warning' : 'neutral'}>{stageLabels[stage]}</ToneBadge> },
      { label: 'Người được giao duyệt chi', value: repair.approverName },
      { label: 'Mức đã duyệt', value: approved && formatMoney(approved.amount) },
      { label: 'Đề nghị chờ duyệt', value: selected && `${selected.vendor} · ${formatMoney(selected.amount)}` },
      { label: 'Lịch hẹn', value: repair.appointmentAt && formatDateTime(repair.appointmentAt) },
    ]} />
    <div className="flex flex-wrap gap-2">
      {canQuote && button('ADD_QUOTE')}
      {selected && canQuote && !emergencyInspection && button('APPROVE', selected.revision)}
      {selected && canQuote && button('DECLINE', selected.revision)}
      {!warranty && <>
        {!closed && button('PROGRESS')}
        {approved && (stage === 'APPROVED' || stage === 'BOOKED' || stage === 'REWORK')
        && button('BOOK', approved.revision, stage === 'BOOKED' ? 'Đổi lịch sửa' : undefined)}
        {stage === 'BOOKED' && button('CLEAR_BOOKING')}
        {stage === 'BOOKED' && button('FINISHED')}
        {stage === 'VERIFYING' && !selected && button('INSPECT_PASS')}
        {stage === 'VERIFYING' && button('INSPECT_FAIL')}
        {!closed && stage !== 'VERIFYING' && button('EMERGENCY_FINISHED')}
        {!closed && button('CANCEL')}
        {stage === 'ACCEPTED' && button('REOPEN')}
      </>}
    </div>
    {selected && emergencyInspection && <p className="supporting-text">Ghi quyết định về đề nghị đang chờ rồi đối soát khoản chi của ca khẩn.</p>}
    {quotes.length > 0 && <div className="space-y-2">
      <h3 className="font-medium">Báo giá</h3>
      <ul className="divide-y rounded-md border">
        {quotes.map((quote) => <li key={quote.revision} className="space-y-1 px-3 py-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-medium">{quote.vendor} · {formatMoney(quote.amount)}</span>
            {quote.revision === approved?.revision && <ToneBadge tone="success">Đã duyệt</ToneBadge>}
            {quote.revision === selected?.revision && <ToneBadge tone="warning">Chờ duyệt</ToneBadge>}
          </div>
          <p className="supporting-text">Phiên bản {quote.revision} · {quote.contact} · Hiệu lực đến {formatDate(quote.validThrough)}
            {quote.reference && ` · ${quote.reference}`}{quote.proposedAt && ` · Lịch đề xuất ${formatDateTime(quote.proposedAt)}`}</p>
          <p className="text-sm">{quote.scope}</p>
          <p className="supporting-text">{quote.priceBasis}</p>
          {canQuote && quote.revision !== approved?.revision && quote.revision !== selected?.revision
            && quote.validThrough >= todayInBusinessZone() && button('SELECT_QUOTE', quote.revision)}
        </li>)}
      </ul>
    </div>}
    {review && <div className="space-y-2 border-t pt-4">
      <h3 className="font-medium">Đối soát thuê ngoài</h3>
      <InfoList rows={[
        { label: 'Tình trạng', value: review.status && reviewLabels[review.status] },
        { label: 'Chi thực tế', value: review.actual != null ? formatMoney(review.actual) : null },
        { label: 'Thực chi trừ mức duyệt', value: review.difference != null ? formatMoney(review.difference) : null },
        { label: 'Ghi chú trên khoản chi', value: review.reference },
        { label: 'Người theo dõi gần nhất', value: review.lastReview?.actorName },
        { label: 'Hạn theo dõi', value: review.lastReview?.reviewOn && formatDate(review.lastReview.reviewOn) },
        { label: 'Chứng từ đã kiểm tra', value: review.lastReview?.receipt },
      ]} />
      <div className="flex flex-wrap gap-2">
        {review.status !== 'RECONCILED' && button('FOLLOW_UP_COST')}
        {closed && review.actual != null && review.approved != null && review.difference != null
          && Number(review.difference) <= 0 && review.status !== 'RECONCILED' && button('RECONCILE')}
        {closed && review.actual != null && (review.approved == null || Number(review.difference) > 0)
          && review.status !== 'EXCEPTION' && button('COST_EXCEPTION')}
      </div>
    </div>}
    {Boolean(repair.events?.length) && <details className="border-t pt-3">
      <summary className="cursor-pointer text-sm font-medium">Lịch sử thuê ngoài và duyệt chi</summary>
      <ul className="mt-2 space-y-2">
        {repair.events?.map((event) => {
          const quote = quotes.find((item) => item.revision === event.quoteRevision)
          return <li key={event.sequence} className="text-sm">
            <p className="font-medium">{event.action && actionLabels[event.action]} · {event.actorName}
              {quote && ` · Báo giá ${quote.revision}, ${quote.vendor}, ${formatMoney(quote.amount)}`}</p>
            <p className="supporting-text">{event.occurredAt && formatDateTime(event.occurredAt)} · {event.note}</p>
            {event.appointmentAt && <p className="supporting-text">Giờ hẹn {formatDateTime(event.appointmentAt)}</p>}
            {event.actual != null && <p className="supporting-text">Thực chi lúc đối soát {formatMoney(event.actual)}
              {event.receipt && ` · ${event.receipt}`}</p>}
          </li>
        })}
      </ul>
    </details>}
  </div>
}

function RepairForm({ ws, row, repair, intent, onClose, onReload }: {
  ws: string; row: WorkView; repair?: Repair; intent: Intent; onClose: () => void; onReload: () => void
}) {
  const queryClient = useQueryClient()
  const { action, quoteRevision } = intent
  const [actor, setActor] = useState<Selection>(null)
  const [approver, setApprover] = useState<Selection>(row.work.coordinatorId && row.coordinatorName
    ? { id: row.work.coordinatorId, name: row.coordinatorName } : null)
  const [message, setMessage] = useState('')
  const save = useMutation({ mutationFn: (body: RepairChange) => changeRepair(ws, row.work.id, body),
    onSuccess: (view) => {
      queryClient.setQueryData(repairKey(ws, row.work.id), view)
      refreshAfterWrites(queryClient)
      onClose()
    } })
  const error = save.error as ApiError | null
  const start = action === 'START'
  const addingQuote = action === 'ADD_QUOTE'
  const receipt = action === 'RECONCILE' || action === 'COST_EXCEPTION'
  const quote = repair?.quotes?.find((option) => option.revision === quoteRevision)

  function submit(event: FormEvent<HTMLFormElement>) {
    const values = formData(event)
    if (!values) return
    if (!actor || (start && !approver)) { setMessage('Chọn người thực hiện và người duyệt khi mở hồ sơ.'); return }
    const amount = addingQuote ? parseMoneyText(values.text('amount')) : null
    if (addingQuote && amount == null) { setMessage(BAD_MONEY); return }
    setMessage('')
    save.mutate({ action, quoteRevision, version: repair?.version ?? 0, actorId: actor.id,
      note: values.text('note'), approverId: start ? approver?.id : undefined,
      appointmentAt: values.instant('appointmentAt'), reviewOn: values.text('reviewOn') || undefined,
      receipt: values.text('receipt') || undefined,
      quote: addingQuote && amount != null ? { vendor: values.text('vendor'), contact: values.text('contact'),
        scope: values.text('scope'), priceBasis: values.text('priceBasis'), amount, validThrough: values.text('validThrough'),
        proposedAt: values.instant('proposedAt'), reference: values.text('reference') || undefined } : undefined })
  }

  return <DialogForm submitLabel={actionLabels[action]} pending={save.isPending} onSubmit={submit} onCancel={onClose}
    errors={[message, error?.isVersionConflict ? '' : error?.detail ?? ''].filter(Boolean)}
    conflict={error?.isVersionConflict ? { isReloading: false, onReload: () => { onReload(); save.reset() } } : null}>
    <PersonField ws={ws} label={action === 'FOLLOW_UP_COST' ? 'Người phụ trách theo dõi' : 'Người thực hiện'} value={actor} onChange={setActor} />
    {start && <PersonField ws={ws} label="Người được giao duyệt chi" value={approver} onChange={setApprover} />}
    {quote?.amount != null && <p className="text-sm">{quote.vendor} · {formatMoney(quote.amount)} · {quote.scope}</p>}
    {addingQuote && <>
      <TextField name="vendor" label="Nhà cung cấp" required maxLength={200} />
      <TextField name="contact" label="Người và kênh liên hệ" required maxLength={300} />
      <TextField name="reference" label="Số báo giá hoặc tài liệu liên quan" maxLength={200} />
      <TextareaField name="scope" label="Phạm vi công việc" required maxLength={500} rows={2} />
      <TextareaField name="priceBasis" label="Công, vật tư và các khoản đã bao gồm" required maxLength={500} rows={2} />
      <TextField name="amount" label="Tổng báo giá (đồng)" inputMode="numeric" required />
      <TextField name="validThrough" label="Có hiệu lực đến hết ngày" type="date" required />
      <TextField name="proposedAt" label="Lịch đến dự kiến" type="datetime-local" />
    </>}
    {action === 'BOOK' && <TextField name="appointmentAt" label="Giờ hẹn đã xác nhận" type="datetime-local" required
      defaultValue={repair?.appointmentAt ? localInputTime(repair.appointmentAt) : undefined} />}
    {action === 'FOLLOW_UP_COST' && <TextField name="reviewOn" label="Hạn theo dõi" type="date" min={todayInBusinessZone()} required />}
    {receipt && <TextField name="receipt" label="Căn cứ chứng từ đã kiểm tra" maxLength={500} required={action === 'RECONCILE'} />}
    <TextareaField name="note" label={action === 'INSPECT_FAIL' ? 'Điểm chưa đạt và yêu cầu làm lại' : 'Nội dung và căn cứ'}
      required maxLength={500} rows={3} />
  </DialogForm>
}
