import { useState } from 'react'

import { ButtonLink } from '@/components/common/ButtonLink'
import { DataTable, type Column } from '@/components/data/DataTable'
import { ToneBadge } from '@/components/data/ToneBadge'
import { ConfirmDialog } from '@/components/form/ConfirmDialog'
import { InfoCard, InfoList } from '@/components/page/InfoCard'
import { Button } from '@/components/ui/button'
import { toast } from '@/components/ui/toast'
import { EvidenceButton } from '@/features/media'
import { formatDate, formatDateTime } from '@/lib/format'

import { HANDOVER_KIND_LABEL, OUTCOME_LABEL, OUTCOME_TONE } from '../labels'
import { useDeleteHandoverDraft } from '../queries'
import type { Handover, HandoverLine, Stay } from '../types'
import { CheckInDialog } from './CheckInDialog'
import { CheckOutDialog } from './CheckOutDialog'
import { CorrectHandoverDialog } from './CorrectHandoverDialog'
import { FollowUpDialog, ResolveLineDialog } from './LineFollowDialogs'

/**
 * Một biên bản của lượt (spec Đợt 13, H9, H10): phần đầu, các mục và chênh lệch đang theo dõi. Bản đã xác
 * nhận thì đính chính được; nháp thì soạn tiếp hoặc bỏ.
 */
export function HandoverCard({ ws, stay, handover }: { ws: string; stay: Stay; handover: Handover }) {
  const draft = handover.status === 'DRAFT'
  const checkOut = handover.kind === 'CHECK_OUT'
  const title = draft ? `Nháp ${HANDOVER_KIND_LABEL[handover.kind].toLowerCase()}` : HANDOVER_KIND_LABEL[handover.kind]
  const [dialog, setDialog] = useState<'resume' | 'discard' | 'correct' | null>(null)
  const close = (open: boolean) => !open && setDialog(null)

  return (
    <InfoCard
      title={title}
      actions={
        draft ? (
          <span className="flex gap-2">
            <Button size="sm" variant="outline" onClick={() => setDialog('discard')}>
              Bỏ nháp
            </Button>
            <Button size="sm" onClick={() => setDialog('resume')}>
              Soạn tiếp
            </Button>
          </span>
        ) : (
          <span className="flex flex-wrap gap-2">
            <ButtonLink size="sm" variant="outline" to={`/w/${ws}/stays/${stay.id}/handovers/${handover.id}/print/${handover.version}`}>Xem bản in</ButtonLink>
            <Button size="sm" variant="outline" onClick={() => setDialog('correct')}>Đính chính</Button>
          </span>
        )
      }
    >
      {handover.noBaseline && (
        <span>
          <ToneBadge tone="warning">Chưa có mốc đối chiếu</ToneBadge>
        </span>
      )}
      <InfoList
        rows={[
          { label: checkOut ? 'Ngày tiếp quản' : 'Ngày nhận', value: handedAt(handover) },
          ...(checkOut ? [{ label: 'Ngày ở cuối', value: handover.lastDay && formatDate(handover.lastDay) }] : []),
          { label: 'Người phụ trách', value: handover.staffName },
          { label: checkOut ? 'Bên trả' : 'Bên nhận', value: handover.counterpart },
          { label: 'Ghi chú', value: handover.note },
          ...(checkOut ? [{ label: 'Ý kiến bảo lưu', value: handover.dissent }] : []),
          ...(draft ? [] : [{ label: 'Xác nhận lúc', value: handover.confirmedAt && formatDateTime(handover.confirmedAt) }]),
        ]}
      />
      {handover.lines.length === 0 ? (
        <p className="text-sm text-muted-foreground">Không có mục nào: chỉ giao chỗ.</p>
      ) : (
        <LinesTable ws={ws} handover={handover} />
      )}
      {draft && handover.kind === 'CHECK_IN' && <CheckInDialog ws={ws} stay={stay} open={dialog === 'resume'} onOpenChange={close} />}
      {draft && checkOut && <CheckOutDialog ws={ws} stay={stay} open={dialog === 'resume'} onOpenChange={close} />}
      {draft && <DiscardDraftDialog ws={ws} handover={handover} open={dialog === 'discard'} onOpenChange={close} />}
      {!draft && <CorrectHandoverDialog ws={ws} handover={handover} open={dialog === 'correct'} onOpenChange={close} />}
    </InfoCard>
  )
}

function handedAt(handover: Handover): string | null {
  if (!handover.handedOn) return null
  return [formatDate(handover.handedOn), handover.handedTime].filter(Boolean).join(' ')
}

function LinesTable({ ws, handover }: { ws: string; handover: Handover }) {
  const checkOut = handover.kind === 'CHECK_OUT'
  const confirmed = handover.status === 'CONFIRMED'
  const columns: Column<HandoverLine>[] = [
    {
      header: 'Mục',
      phone: 'title',
      cell: (line) => (
        <span className="flex flex-col">
          <span className="font-medium">{line.label}</span>
          {line.itemCode && <span className="text-xs text-muted-foreground tabular-nums">{line.itemCode}</span>}
        </span>
      ),
    },
    {
      header: 'Số lượng',
      align: 'end',
      cell: (line) =>
        line.expectedQty != null && line.expectedQty !== line.qty ? `${line.qty} (theo biên bản nhận ${line.expectedQty})` : line.qty,
    },
    ...(checkOut
      ? [
          {
            header: 'Kết quả',
            phone: 'aside' as const,
            cell: (line: HandoverLine) => line.outcome && <ToneBadge tone={OUTCOME_TONE[line.outcome]}>{OUTCOME_LABEL[line.outcome]}</ToneBadge>,
          },
        ]
      : []),
    { header: 'Tình trạng, ghi chú', cell: (line) => [line.condition, line.note].filter(Boolean).join(' · ') },
    ...(confirmed ? [{ header: 'Bằng chứng', cell: (line: HandoverLine) =>
      <EvidenceButton ws={ws} owner={{ type: 'HANDOVER_LINE', id: line.id }} title={line.label} /> }] : []),
    ...(checkOut && confirmed ? [{ header: 'Theo dõi', cell: (line: HandoverLine) => <FollowCell ws={ws} line={line} /> }] : []),
  ]
  return <DataTable label={`Các mục của ${HANDOVER_KIND_LABEL[handover.kind].toLowerCase()}`} columns={columns} rows={handover.lines} />
}

/** Theo dõi của một mục có chênh lệch (H10): đang mở thì người xử lý, hạn, nút phân công và đóng; đã đóng thì kết quả. */
function FollowCell({ ws, line }: { ws: string; line: HandoverLine }) {
  const [dialog, setDialog] = useState<'follow' | 'resolve' | null>(null)
  const close = (open: boolean) => !open && setDialog(null)
  if (line.followStatus === 'RESOLVED') {
    return (
      <span className="flex flex-col gap-0.5 text-sm">
        <span>
          <ToneBadge tone="success">{`Đã xử lý ${line.resolvedOn ? formatDate(line.resolvedOn) : ''}`.trim()}</ToneBadge>
        </span>
        {line.resolution && <span>{line.resolution}</span>}
        {line.resolvedByName && <span className="text-xs text-muted-foreground">{`Xác nhận: ${line.resolvedByName}`}</span>}
      </span>
    )
  }
  if (line.followStatus !== 'OPEN') return null
  const who = [line.assigneeName, line.dueOn && `hạn ${formatDate(line.dueOn)}`].filter(Boolean).join(' · ')
  return (
    <span className="flex flex-col items-start gap-1 text-sm">
      <ToneBadge tone="warning">Đang theo dõi</ToneBadge>
      {who && <span>{who}</span>}
      {line.followNote && <span className="text-xs text-muted-foreground">{line.followNote}</span>}
      <span className="flex gap-1">
        <Button size="sm" variant="ghost" onClick={() => setDialog('follow')}>
          Phân công
        </Button>
        <Button size="sm" variant="outline" onClick={() => setDialog('resolve')}>
          Đã xử lý
        </Button>
      </span>
      <FollowUpDialog ws={ws} line={line} open={dialog === 'follow'} onOpenChange={close} />
      <ResolveLineDialog ws={ws} line={line} open={dialog === 'resolve'} onOpenChange={close} />
    </span>
  )
}

function DiscardDraftDialog({
  ws,
  handover,
  open,
  onOpenChange,
}: {
  ws: string
  handover: Handover
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const discard = useDeleteHandoverDraft(ws)
  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Bỏ nháp?"
      description={`Nháp ${HANDOVER_KIND_LABEL[handover.kind].toLowerCase()} sẽ bị xoá. Lượt không đổi.`}
      confirmLabel="Bỏ nháp"
      destructive
      pending={discard.isPending}
      error={discard.error}
      onClose={discard.reset}
      onConfirm={() =>
        discard.mutate(
          { id: handover.occupancyId, kind: handover.kind, version: handover.version },
          {
            onSuccess: () => {
              toast.add({ title: 'Đã bỏ nháp', type: 'success' })
              onOpenChange(false)
            },
          },
        )
      }
    />
  )
}
