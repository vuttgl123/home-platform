import { ConfirmDialog } from '@/components/form/ConfirmDialog'

import { useRemovePhoto } from '../queries'
import type { Photo, PhotoOwner } from '../types'

/** Hỏi lại trước khi gỡ một ảnh; `onRemoved` chạy sau khi gỡ xong (bỏ ảnh bìa nếu cần). */
export function RemovePhotoDialog({
  ws,
  owner,
  photo,
  open,
  onOpenChange,
  onRemoved,
}: {
  ws: string
  owner: PhotoOwner
  photo: Photo
  open: boolean
  onOpenChange: (open: boolean) => void
  onRemoved: () => Promise<void> | void
}) {
  const remove = useRemovePhoto(ws, owner)
  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Gỡ ảnh này?"
      description="Ảnh không còn hiện ở đây. Bản ghi vẫn giữ dấu vết ai đã gỡ và lúc nào."
      confirmLabel="Gỡ ảnh"
      destructive
      pending={remove.isPending}
      error={remove.error}
      onConfirm={() =>
        remove.mutate(photo.id, {
          onSuccess: async () => {
            await onRemoved()
            onOpenChange(false)
          },
        })
      }
      onClose={remove.reset}
    />
  )
}
