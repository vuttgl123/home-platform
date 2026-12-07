import { useState } from 'react'

import { ViewDialog } from '@/components/common/ViewDialog'
import { ListSkeleton } from '@/components/feedback/ListSkeleton'
import { FormError } from '@/components/form/FormError'
import { TextField } from '@/components/form/TextField'
import { useReload } from '@/components/form/useReload'
import { VersionConflictAlert } from '@/components/form/VersionConflictAlert'
import { Button } from '@/components/ui/button'
import { toast } from '@/components/ui/toast'

import { useRestoreVersion, useVersion } from '../queries'
import type { EntityKind, SnapshotRow } from '../types'
import { SnapshotFields } from './SnapshotFields'

/**
 * Nội dung của một version, và lối khôi phục về nó (trừ version đang hiện hành). Khôi phục chỉ
 * đổi nội dung; chỗ đứng (cha của địa điểm, chỗ đặt và trạng thái gỡ của đồ đạc) giữ nguyên.
 */
export function VersionDialog<Snapshot>({
  ws,
  kind,
  id,
  versionNo,
  currentVersion,
  snapshotRows,
  onRestored,
  onReload,
  onOpenChange,
}: {
  ws: string
  kind: EntityKind
  id: string
  versionNo: number
  currentVersion: number
  /** Các trường của một bản; `null` khi danh mục để hiện chúng còn đang tải. */
  snapshotRows: ((snapshot: Snapshot) => SnapshotRow[]) | null
  onRestored: (restored: unknown) => void
  onReload: () => Promise<unknown>
  onOpenChange: (open: boolean) => void
}) {
  const version = useVersion<Snapshot>(ws, kind, id, versionNo)
  const restore = useRestoreVersion(ws, kind, id)
  const [confirming, setConfirming] = useState(false)
  const [note, setNote] = useState('')
  const isCurrent = versionNo === currentVersion
  const conflict = restore.error?.isVersionConflict === true

  const reload = useReload(async () => {
    await onReload()
    restore.reset()
  })

  function confirm() {
    restore.mutate(
      { versionNo, currentVersion, note: note.trim() || undefined },
      {
        onSuccess: (restored) => {
          toast.add({ title: `Đã khôi phục về v${versionNo}`, type: 'success' })
          onRestored(restored)
          onOpenChange(false)
        },
      },
    )
  }

  const failure =
    restore.error && !conflict
      ? restore.error.status === 400
        ? [restore.error.detail, 'Nội dung cũ không còn hợp lệ với danh mục hiện tại. Sửa tay bản hiện tại thay vì khôi phục.']
        : [restore.error.detail]
      : []

  return (
    <ViewDialog
      onClose={() => onOpenChange(false)}
      title={`Bản v${versionNo}`}
      description={isCurrent ? 'Đây là bản đang dùng.' : undefined}
      notice={
        <>
          {!isCurrent && confirming && (
            <TextField
              label="Ghi chú"
              description="Chỉ nội dung được khôi phục; chỗ đứng giữ nguyên."
              maxLength={255}
              value={note}
              onChange={(event) => setNote(event.target.value)}
            />
          )}
          {conflict && <VersionConflictAlert {...reload} />}
          <FormError messages={failure} />
        </>
      }
      actions={
        !isCurrent &&
        (confirming ? (
          <Button type="button" disabled={restore.isPending || conflict} onClick={confirm}>
            Khôi phục
          </Button>
        ) : (
          <Button type="button" disabled={!version.data} onClick={() => setConfirming(true)}>
            Khôi phục bản này
          </Button>
        ))
      }
    >
      {version.data && snapshotRows ? (
        <div className="text-sm">
          <SnapshotFields rows={snapshotRows(version.data.snapshot)} />
        </div>
      ) : version.error ? (
        <FormError messages={[version.error.detail]} />
      ) : (
        <ListSkeleton />
      )}
    </ViewDialog>
  )
}
