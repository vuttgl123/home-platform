import { useQuery } from '@tanstack/react-query'
import { PrinterIcon } from 'lucide-react'
import { Link, useParams } from 'react-router'

import { registry, unwrap, workspaceHeaders, type ApiError } from '@/api'
import { ButtonLink } from '@/components/common/ButtonLink'
import { DataTable, type Column } from '@/components/data/DataTable'
import { ErrorState } from '@/components/feedback/ErrorState'
import { ListSkeleton } from '@/components/feedback/ListSkeleton'
import { InfoList } from '@/components/page/InfoCard'
import { PageHeader } from '@/components/page/PageHeader'
import { Button } from '@/components/ui/button'
import { formatDate, formatDateTime } from '@/lib/format'
import { isId } from '@/lib/ids'

import { HANDOVER_KIND_LABEL, OUTCOME_LABEL } from '../labels'
import { useStay } from '../queries'
import type { Handover, HandoverLine } from '../types'

export function HandoverPrintPage() {
  const { workspaceId: ws = '', occupancyId, handoverId, version: requested = '' } = useParams()
  const version = Number(requested)
  const valid = isId(occupancyId) && isId(handoverId) && /^\d+$/.test(requested) && Number.isSafeInteger(version) && version > 0
  const stay = useStay(ws, occupancyId)
  const handover = useQuery<Handover, ApiError>({
    queryKey: ['handover-print', ws, occupancyId, handoverId, version],
    enabled: valid,
    queryFn: async () => await unwrap(registry.GET('/occupancies/{id}/handovers/{handoverId}/versions/{version}', {
      params: { header: workspaceHeaders(ws), path: { id: occupancyId!, handoverId: handoverId!, version } },
    })) as Handover,
  })
  const back = `/w/${ws}/stays/${occupancyId ?? ''}#bien-ban`
  const record = handover.data
  const columns: Column<HandoverLine>[] = [
    { header: 'Mục', phone: 'title', cell: (line) => `${line.label}${line.itemCode ? ` · ${line.itemCode}` : ''}` },
    { header: 'Số lượng', cell: (line) => line.expectedQty != null && line.expectedQty !== line.qty ? `${line.qty} / dự kiến ${line.expectedQty}` : line.qty },
    { header: 'Kết quả', cell: (line) => <>
      {[line.outcome && OUTCOME_LABEL[line.outcome], line.condition, line.note].filter(Boolean).join(' · ')}
      {line.followStatus && <Link className="ml-2 text-primary hover:underline print:hidden" to={`/w/${ws}/work?source=HANDOVER_ISSUE:${line.id}`}>Xem việc</Link>}
    </> },
  ]
  return <main className="mx-auto flex min-w-0 max-w-4xl flex-col gap-6 p-4 sm:p-6 print:max-w-none print:p-0">
    <div className="flex flex-wrap gap-2 print:hidden">
      <ButtonLink variant="outline" to={back}>Về biên bản</ButtonLink>
      <Button disabled={!record || !stay.data} onClick={() => window.print()}><PrinterIcon aria-hidden /> In biên bản</Button>
    </div>
    {!valid ? <p>Đường dẫn phiên bản biên bản không hợp lệ.</p>
      : handover.error?.status === 404 ? <p>Phiên bản này chưa có trong hồ sơ lưu. Mở lại biên bản để chọn bản hiện hành.</p>
        : handover.error ? <ErrorState error={handover.error} onRetry={() => void handover.refetch()} />
          : stay.error ? <ErrorState error={stay.error} onRetry={() => void stay.refetch()} />
            : record && stay.data ? <>
              <div className="space-y-3 border-b pb-4">
                <PageHeader title={HANDOVER_KIND_LABEL[record.kind]} description={`${stay.data.personFullName} · ${record.placeName || stay.data.placeName}`} />
                <p className="supporting-text tabular-nums">Biên bản {record.id} · Phiên bản {record.version}</p>
              </div>
              <InfoList rows={[
                { label: 'Bàn giao thực tế', value: [record.handedOn && formatDate(record.handedOn), record.handedTime].filter(Boolean).join(' ') },
                { label: 'Xác nhận lúc', value: record.confirmedAt && formatDateTime(record.confirmedAt) },
                { label: 'Người phụ trách', value: record.staffName },
                { label: 'Bên giao hoặc nhận', value: record.counterpart },
                ...(record.lastDay ? [{ label: 'Ngày ở cuối', value: formatDate(record.lastDay) }] : []),
              ]} />
              {record.note && <p className="record-note border-s-2 ps-3"><strong className="font-medium">Ghi chú</strong>{' · '}{record.note}</p>}
              {record.dissent && <p className="record-note border-s-2 ps-3"><strong className="font-medium">Ý kiến bảo lưu</strong>{' · '}{record.dissent}</p>}
              {record.lines.length > 0 && <DataTable label="Các mục bàn giao" rows={record.lines} columns={columns} />}
            </> : <ListSkeleton rows={4} />}
  </main>
}
