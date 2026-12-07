import { ConfirmDialog } from '@/components/form/ConfirmDialog'
import { toast } from '@/components/ui/toast'

import { useDeleteOwnership } from '../queries'
import type { Ownership } from '../types'
import { STALE_ROW } from './ownershipForm'

/** Xoá một dòng sở hữu nhập nhầm. Bán hay hết sở hữu thật thì dùng "Thôi sở hữu" hoặc "Chuyển nhượng". */
export function DeleteOwnershipDialog({
  ws,
  ownership,
  open,
  onOpenChange,
}: {
  ws: string
  ownership: Ownership
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const remove = useDeleteOwnership(ws)
  const error = remove.error ? (remove.error.isVersionConflict ? STALE_ROW : remove.error.detail) : null
  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title={`Xoá dòng sở hữu của ${ownership.personFullName} tại ${ownership.placeName}?`}
      description="Chỉ dùng cho dòng nhập nhầm. Hết sở hữu thật thì dùng “Thôi sở hữu” hoặc “Chuyển nhượng” để giữ lại lịch sử."
      confirmLabel="Xoá"
      destructive
      pending={remove.isPending}
      error={error}
      onConfirm={() =>
        remove.mutate(ownership, {
          onSuccess: () => {
            toast.add({ title: 'Đã xoá dòng sở hữu', type: 'success' })
            onOpenChange(false)
          },
        })
      }
      onClose={remove.reset}
    />
  )
}
