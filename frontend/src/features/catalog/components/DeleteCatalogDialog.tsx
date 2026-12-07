import { ConfirmDialog } from '@/components/form/ConfirmDialog'
import { toast } from '@/components/ui/toast'

import { useCatalogWrite } from '../queries'

/**
 * Xoá hẳn một loại địa điểm hay nhóm đồ. Chỉ được khi chưa bản ghi nào dùng nó; nếu đang dùng,
 * backend trả lý do và hộp thoại mời lưu trữ thay vì xoá.
 */
export function DeleteCatalogDialog({
  ws,
  name,
  remove,
  archive,
  onClose,
}: {
  ws: string
  name: string
  remove: () => Promise<unknown>
  archive: () => Promise<unknown>
  onClose: () => void
}) {
  const deletion = useCatalogWrite(ws, remove)
  const archiving = useCatalogWrite(ws, archive)
  const inUse = deletion.error?.status === 409

  function confirm() {
    const write = inUse ? archiving : deletion
    write.mutate(undefined, {
      onSuccess: () => {
        toast.add({ title: `${inUse ? 'Đã lưu trữ' : 'Đã xoá'} ${name}`, type: 'success' })
        onClose()
      },
    })
  }

  return (
    <ConfirmDialog
      open
      onOpenChange={(open) => !open && onClose()}
      title={`Xoá ${name}?`}
      description="Chỉ xoá được khi chưa bản ghi nào dùng nó. Mục tuỳ biến riêng của nó bị xoá theo."
      confirmLabel={inUse ? 'Lưu trữ thay vì xoá' : 'Xoá'}
      destructive={!inUse}
      pending={deletion.isPending || archiving.isPending}
      error={archiving.error ?? deletion.error}
      onConfirm={confirm}
    />
  )
}
