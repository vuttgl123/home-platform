import { CalendarPlusIcon, PencilIcon, PlusIcon, Trash2Icon } from 'lucide-react'
import { useState } from 'react'

import { ActionMenu } from '@/components/common/ActionMenu'
import { ToneBadge } from '@/components/data/ToneBadge'
import { ConfirmDialog } from '@/components/form/ConfirmDialog'
import { InfoCard } from '@/components/page/InfoCard'
import { Button } from '@/components/ui/button'
import { toast } from '@/components/ui/toast'
import { formatDate } from '@/lib/format'
import { formatMoney } from '@/lib/money'

import { useDeleteDocument, useStayDocuments } from '../queries'
import type { StayDocument } from '../types'
import { DocumentDialog, type DocumentMode } from './DocumentDialog'

/** Tên một giấy tờ để đọc: "Hợp đồng · HĐ-12/2026". */
const nameOf = (document: StayDocument) => [document.docType, document.refNo].filter(Boolean).join(' · ')

/**
 * Phần "Giấy tờ" của trang lượt (spec Đợt 13, H12): loại, số, ngày hiệu lực và hết hạn, tiền cọc. Dòng đã
 * gia hạn vẫn hiện, có nhãn "Đã gia hạn", sau các dòng còn hiệu lực.
 */
export function DocumentsSection({ ws, occupancyId }: { ws: string; occupancyId: string }) {
  const documents = useStayDocuments(ws, occupancyId)
  const [mode, setMode] = useState<DocumentMode | null>(null)
  const [deleting, setDeleting] = useState<StayDocument | null>(null)
  const rows = [...(documents.data ?? [])].sort((a, b) => Number(a.replacedBy != null) - Number(b.replacedBy != null))

  return (
    <InfoCard
      title="Giấy tờ"
      actions={
        <Button size="sm" variant="outline" onClick={() => setMode({ kind: 'add' })}>
          <PlusIcon aria-hidden="true" />
          Thêm giấy tờ
        </Button>
      }
    >
      {documents.data && rows.length === 0 && <p className="text-sm text-muted-foreground">Chưa có giấy tờ nào.</p>}
      {rows.length > 0 && (
        <ul className="flex flex-col divide-y">
          {rows.map((document) => (
            <li key={document.id} className="flex items-start justify-between gap-2 py-2 first:pt-0 last:pb-0">
              <DocumentFacts document={document} />
              <ActionMenu
                label={`Thao tác với ${nameOf(document)}`}
                groups={[
                  [
                    { label: 'Sửa', icon: PencilIcon, onSelect: () => setMode({ kind: 'edit', document }) },
                    document.replacedBy == null && { label: 'Gia hạn', icon: CalendarPlusIcon, onSelect: () => setMode({ kind: 'renew', document }) },
                  ],
                  [{ label: 'Xoá', icon: Trash2Icon, destructive: true, onSelect: () => setDeleting(document) }],
                ]}
              />
            </li>
          ))}
        </ul>
      )}
      {mode && (
        <DocumentDialog ws={ws} occupancyId={occupancyId} mode={mode} open onOpenChange={(open) => !open && setMode(null)} />
      )}
      {deleting && <DeleteDocumentDialog ws={ws} document={deleting} onClose={() => setDeleting(null)} />}
    </InfoCard>
  )
}

function DocumentFacts({ document }: { document: StayDocument }) {
  const replaced = document.replacedBy != null
  return (
    <div className={replaced ? 'flex flex-col gap-0.5 text-sm text-muted-foreground' : 'flex flex-col gap-0.5 text-sm'}>
      <span className="flex flex-wrap items-center gap-2">
        <span className="font-medium">{nameOf(document)}</span>
        {replaced && <ToneBadge tone="neutral">Đã gia hạn</ToneBadge>}
      </span>
      <span className="flex flex-wrap gap-x-3 text-muted-foreground tabular-nums">
        {document.validFrom && <span>{`Hiệu lực ${formatDate(document.validFrom)}`}</span>}
        {document.validUntil && <span>{`Hết hạn ${formatDate(document.validUntil)}`}</span>}
        {document.deposit && <span>{`Cọc ${formatMoney(document.deposit)}`}</span>}
      </span>
      {document.note && <span className="text-muted-foreground">{document.note}</span>}
    </div>
  )
}

function DeleteDocumentDialog({ ws, document, onClose }: { ws: string; document: StayDocument; onClose: () => void }) {
  const remove = useDeleteDocument(ws)
  return (
    <ConfirmDialog
      open
      onOpenChange={(open) => !open && onClose()}
      title="Xoá giấy tờ?"
      description={`${nameOf(document)} sẽ bị xoá. Dùng khi ghi nhầm; giấy tờ hết hạn thì gia hạn thay vì xoá.`}
      confirmLabel="Xoá"
      destructive
      pending={remove.isPending}
      error={remove.error}
      onClose={remove.reset}
      onConfirm={() =>
        remove.mutate(document, {
          onSuccess: () => {
            toast.add({ title: 'Đã xoá giấy tờ', type: 'success' })
            onClose()
          },
        })
      }
    />
  )
}
