import { ArrowLeftIcon, ArrowRightIcon } from 'lucide-react'
import { Link, useLocation, useParams } from 'react-router'

import { ButtonLink } from '@/components/common/ButtonLink'
import { ToneBadge } from '@/components/data/ToneBadge'
import { InfoCard, InfoGrid, InfoList } from '@/components/page/InfoCard'
import { RecordHeader } from '@/components/page/RecordHeader'
import { RecordView } from '@/components/page/RecordView'
import { Stack } from '@/components/page/Stack'
import { RELATION_LABEL, STAGE_LABEL, STAGE_TONE, StayStageBadge, StayWarnings, stayPath, useCapacityCheck } from '@/features/people'
import { formatDate, formatDateTime } from '@/lib/format'
import { remainingCapacityText } from '@/features/places'
import { useScheduleReturn } from '@/lib/operation-navigation'

import { DocumentsSection } from '../components/DocumentsSection'
import { useStayChecklist } from '../checklist-api'
import { HandoverSection } from '../components/HandoverSection'
import { PrepPanel } from '../components/PrepPanel'
import { ReadinessChecklist } from '../components/ReadinessChecklist'
import { StayActions } from '../components/StayActions'
import { StayEvents } from '../components/StayEvents'
import { formatRange } from '../labels'
import { useStay } from '../queries'
import type { Stay } from '../types'

/** Trang `/w/:workspaceId/stays/:occupancyId`: một lượt cư trú, giai đoạn, cảnh báo, ngày, giấy tờ, nhật ký và biên bản (spec Đợt 13, mục 5). */
export function StayPage() {
  const { workspaceId = '', occupancyId } = useParams()
  return (
    <RecordView
      id={occupancyId}
      query={useStay(workspaceId, occupancyId)}
      notFound={{ description: 'Lượt này không có, hoặc đã bị xoá.', homeHref: `/w/${workspaceId}/people` }}
    >
      {(stay) => <StayView key={stay.id} ws={workspaceId} stay={stay} />}
    </RecordView>
  )
}

function StayView({ ws, stay }: { ws: string; stay: Stay }) {
  const recorded = stay.stage === 'RECORDED'
  const { state } = useLocation()
  const calendar = useScheduleReturn(ws)
  return (
    <Stack>
      <RecordHeader
        trail={[
          { label: 'Người', to: `/w/${ws}/people` },
          { label: stay.personFullName, to: `/w/${ws}/people/${stay.personId}` },
        ]}
        title={`Lượt ở ${stay.placeName}`}
        actions={<>{calendar && <ButtonLink variant="outline" to={calendar}>Về lịch bàn giao</ButtonLink>}
          {stay.stage !== 'PLANNED' && stay.stage !== 'CANCELLED' && <ButtonLink variant="outline"
            to={`/w/${ws}/room-operations?new=report&place=${stay.placeId}&person=${stay.personId}&stay=${stay.id}`}>Ghi phản ánh</ButtonLink>}
          <StayActions ws={ws} stay={stay} reschedule={Boolean(calendar && state?.rescheduleFromCalendar === true)} /></>}
        facts={[
          { label: 'Giai đoạn', value: <ToneBadge tone={STAGE_TONE[stay.stage]}>{STAGE_LABEL[stay.stage]}</ToneBadge> },
          // Dòng ghi theo ngày không có giai đoạn thật: trạng thái của nó suy ra từ ngày.
          { label: 'Trạng thái', value: recorded && <StayStageBadge row={stay} /> },
          {
            label: 'Cảnh báo',
            value: stay.warnings.length > 0 && (
              <span className="inline-flex flex-wrap gap-1">
                <StayWarnings warnings={stay.warnings} />
              </span>
            ),
          },
          ...dateFacts(stay),
        ]}
      >
        {recorded && (
          <p className="max-w-prose text-sm text-muted-foreground">
            Dòng ghi theo ngày: trạng thái suy ra từ ngày, không có biên bản nhận. Khi người này dọn đi, trả chỗ để khép
            lại kèm biên bản.
          </p>
        )}
        {(stay.previousId || stay.nextId) && (
          <nav aria-label="Chuyển chỗ" className="flex flex-wrap gap-4 text-sm">
            {stay.previousId && (
              <Link to={stayPath(ws, stay.previousId)} className="inline-flex items-center gap-1 text-primary hover:underline">
                <ArrowLeftIcon aria-hidden="true" className="size-4" />
                Lượt trước
              </Link>
            )}
            {stay.nextId && (
              <Link to={stayPath(ws, stay.nextId)} className="inline-flex items-center gap-1 text-primary hover:underline">
                Lượt sau
                <ArrowRightIcon aria-hidden="true" className="size-4" />
              </Link>
            )}
          </nav>
        )}
      </RecordHeader>
      {stay.stage === 'PLANNED' && <StayReadiness ws={ws} stay={stay} />}
      <ReadinessChecklist ws={ws} stay={stay} />
      <InfoGrid>
        <InfoCard title="Lượt">
          <InfoList
            rows={[
              { label: 'Người', value: <Link to={`/w/${ws}/people/${stay.personId}`} className="hover:underline">{stay.personFullName}</Link> },
              { label: 'Địa điểm', value: <Link to={`/w/${ws}/places/${stay.placeId}`} className="hover:underline">{stay.placeName}</Link> },
              { label: 'Quan hệ', value: RELATION_LABEL[stay.relation] },
              ...(recorded
                ? [{ label: 'Ngày ở', value: formatRange(stay.startDate, stay.endDate) }]
                : [
                    { label: 'Kế hoạch', value: formatRange(stay.plannedStartDate, stay.plannedEndDate) },
                    { label: 'Thực tế', value: actualRange(stay) },
                  ]),
              ...(stay.reviewOn ? [{ label: 'Mốc xem lại', value: formatDate(stay.reviewOn) }] : []),
              ...(stay.returnReportedAt
                ? [{ label: 'Báo đã dọn', value: [formatDateTime(stay.returnReportedAt), stay.returnNote].filter(Boolean).join(' · ') }]
                : []),
              { label: 'Ghi chú', value: stay.note },
            ]}
          />
        </InfoCard>
        <DocumentsSection ws={ws} occupancyId={stay.id} />
        <StayEvents ws={ws} stayId={stay.id} />
      </InfoGrid>
      <HandoverSection ws={ws} stay={stay} />
    </Stack>
  )
}

function StayReadiness({ ws, stay }: { ws: string; stay: Stay }) {
  const checklist = useStayChecklist(ws, stay.id)
  const capacity = useCapacityCheck(ws, stay.placeId, {
    startDate: stay.plannedStartDate ?? stay.startDate,
    endDate: stay.plannedEndDate ?? undefined,
  })
  const space = capacity.data
  return <>
    {space?.suspensions?.map((hold) => <div key={hold.id} className="flex flex-wrap items-center gap-2 rounded-lg border p-3 text-sm">
      <ToneBadge tone={hold.restriction === 'BLOCKED' ? 'warning' : 'info'}>{hold.restriction === 'BLOCKED' ? 'Tạm ngưng xếp chỗ' : 'Chờ kiểm tra mở lại'}</ToneBadge>
      <Link className="text-primary underline-offset-4 hover:underline" to={`/w/${ws}/room-operations/suspensions/${hold.id}`}>{hold.reason}</Link>
    </div>)}
    <PrepPanel ws={ws} placeId={stay.placeId} stayId={stay.id}
    checklistRemaining={checklist.data?.steps.filter((step) => step.required && step.outcome !== 'PASS').length}
    availability={space ? [{ label: 'Sau khi tính lịch trong kỳ dự kiến', detail: remainingCapacityText(space.capacity == null ? null : space.capacity - space.peak) }] : undefined} />
  </>
}

/**
 * Ngày của lượt ở đầu trang, theo giai đoạn: dòng ghi theo ngày "Từ … tới …"; chờ nhận (và đã hủy) là kế
 * hoạch; đã nhận là ngày nhận thực tế và ngày cuối dự kiến; đã trả là ngày nhận và ngày ở cuối thực tế.
 */
function dateFacts(stay: Stay): { label: string; value: string | null }[] {
  switch (stay.stage) {
    case 'RECORDED':
      return [{ label: 'Ngày ở', value: `Từ ${formatDate(stay.startDate)}${stay.endDate ? ` tới ${formatDate(stay.endDate)}` : ''}` }]
    case 'ACTIVE':
      return [
        { label: 'Ngày nhận', value: `Nhận ${formatDate(stay.startDate)}` },
        { label: 'Ngày cuối dự kiến', value: stay.endDate && `Dự kiến tới ${formatDate(stay.endDate)}` },
      ]
    case 'ENDED':
      return [
        { label: 'Ngày nhận', value: `Nhận ${formatDate(stay.startDate)}` },
        { label: 'Ngày ở cuối', value: stay.endDate && `Trả ${formatDate(stay.endDate)}` },
      ]
    default:
      return [{ label: 'Kế hoạch', value: `Dự kiến ${formatRange(stay.plannedStartDate, stay.plannedEndDate) ?? ''}` }]
  }
}

/** Ngày thực tế: chỉ có từ khi đã nhận chỗ. */
function actualRange(stay: Stay): string | null {
  if (stay.stage === 'ACTIVE') return formatRange(stay.startDate, null)
  if (stay.stage === 'ENDED') return formatRange(stay.startDate, stay.endDate)
  return null
}
