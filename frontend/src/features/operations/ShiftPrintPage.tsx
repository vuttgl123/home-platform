import { useQuery } from '@tanstack/react-query'
import { PrinterIcon } from 'lucide-react'
import { useLocation, useParams } from 'react-router'

import type { ApiError } from '@/api'
import { ButtonLink } from '@/components/common/ButtonLink'
import { MetadataList } from '@/components/data/MetadataList'
import { RowList } from '@/components/data/RowList'
import { ErrorState } from '@/components/feedback/ErrorState'
import { ListSkeleton } from '@/components/feedback/ListSkeleton'
import { NotFoundState } from '@/components/feedback/NotFoundState'
import { InfoList } from '@/components/page/InfoCard'
import { PageHeader } from '@/components/page/PageHeader'
import { Section } from '@/components/page/Section'
import { Button } from '@/components/ui/button'
import { CONDITION } from '@/features/inventory'
import { WORK_STATUS, workTitle } from '@/features/work'
import { formatDate, formatDateTime } from '@/lib/format'
import { isId } from '@/lib/ids'

import { getShiftHandoff, type ShiftPacket } from './handoff-api'

export function ShiftPrintPage() {
  const { workspaceId: ws = '', id = '' } = useParams()
  const { search } = useLocation()
  const valid = isId(id)
  const query = useQuery<ShiftPacket, ApiError>({
    queryKey: ['shift-handoffs', ws, id], queryFn: () => getShiftHandoff(ws, id), enabled: valid,
  })
  const packet = query.data
  const backParams = new URLSearchParams(search)
  backParams.set('view', 'history')
  if (valid) backParams.set('packet', id)
  else backParams.delete('packet')
  const back = `/w/${ws}/work/shift?${backParams}`

  return <main className="mx-auto flex min-w-0 max-w-4xl flex-col gap-6 p-4 sm:p-6 print:max-w-none print:p-0">
    <div className="flex flex-wrap gap-2 print:hidden">
      <ButtonLink to={back} variant="outline">Về phiếu giao ca</ButtonLink>
      <Button disabled={!packet || query.isError} onClick={() => window.print()}><PrinterIcon aria-hidden /> In phiếu giao ca</Button>
    </div>
    {!valid || query.error?.isNotFound ? <NotFoundState description="Không tìm thấy phiếu giao ca trong không gian này." homeHref={back} />
      : query.error ? <ErrorState error={query.error} onRetry={() => void query.refetch()} />
        : packet ? <PrintPacket packet={packet} /> : <ListSkeleton rows={4} />}
  </main>
}

function PrintPacket({ packet: { summary, snapshot, notes } }: { packet: ShiftPacket }) {
  return <>
    <header className="space-y-3 border-b pb-4">
      <PageHeader title="Phiếu giao ca" description={summary.placeName ?? 'Toàn không gian'} />
      <p className="supporting-text tabular-nums">Mã phiếu {summary.id}</p>
    </header>
    <InfoList rows={[
      { label: 'Ngày giao ca', value: formatDate(summary.shiftOn) },
      { label: 'Chốt lúc', value: formatDateTime(summary.createdAt) },
      { label: 'Người giao', value: summary.outgoingName },
      { label: 'Người nhận', value: summary.incomingName },
      ...(summary.note ? [{ label: 'Ghi chú lúc chốt', value: summary.note }] : []),
    ]} />
    <Section title="Việc lúc chốt">
      {snapshot.work.length ? <RowList>{snapshot.work.map((row) => <li key={row.work.id} className="space-y-2 px-4 py-3 print:break-inside-avoid">
        <h3 className="record-title">{workTitle(row)}</h3>
        <MetadataList items={[row.placeName, WORK_STATUS[row.work.status], row.assigneeName ?? 'Chưa phân công', `Hạn ${formatDate(row.work.dueOn)}`]} />
        {row.proposedAssigneeName && <p className="record-note">Chờ {row.proposedAssigneeName} tiếp nhận</p>}
        {(row.work.nextStep || row.work.expectedResult) && <p className="record-note">Bước tiếp theo · {row.work.nextStep ?? row.work.expectedResult}</p>}
        {row.evidenceNote && <p className="record-note">Căn cứ · {row.evidenceNote}</p>}
      </li>)}</RowList> : <p className="supporting-text">Không có việc mở lúc chốt.</p>}
    </Section>
    <Section title="Quan sát chờ đối chiếu lúc chốt">
      {snapshot.reviews.length ? <RowList>{snapshot.reviews.map((row) => <li key={row.id} className="space-y-2 px-4 py-3 print:break-inside-avoid">
        <h3 className="record-title">{row.itemName ?? 'Vật chưa xác minh'}</h3>
        <MetadataList items={[row.placeName, row.inventoryName, CONDITION[row.condition], row.quantity == null ? undefined : `SL ${row.quantity}`]} />
        <MetadataList items={[row.managerName ? `Đối chiếu · ${row.managerName}` : undefined, `Ghi nhận ${formatDateTime(row.observedAt)}`, row.inspectorName]} />
        {row.note && <p className="record-note">{row.note}</p>}
      </li>)}</RowList> : <p className="supporting-text">Không có quan sát chờ đối chiếu lúc chốt.</p>}
    </Section>
    {notes.length > 0 && <Section title="Bổ sung sau chốt">
      <RowList>{notes.map((note) => <li key={note.id} className="space-y-2 px-4 py-3 print:break-inside-avoid">
        <p className="record-note">{note.note}</p><MetadataList items={[note.actorName, formatDateTime(note.createdAt)]} />
      </li>)}</RowList>
    </Section>}
  </>
}
