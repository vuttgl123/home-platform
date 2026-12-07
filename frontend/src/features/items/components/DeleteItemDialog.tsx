import { useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'

import { deletedToast } from '@/components/feedback/deletedToast'
import { ConfirmDialog } from '@/components/form/ConfirmDialog'

import { forgetItem, undoDeleteItem, useDeleteItem } from '../queries'
import type { ItemDetail } from '../types'
import { useItemReload } from './useItemReload'

/** Xoá một món nhập nhầm; xong thì về tab Đồ đạc của địa điểm chứa nó. */
export function DeleteItemDialog({
  ws,
  item,
  open,
  onOpenChange,
}: {
  ws: string
  item: ItemDetail
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const remove = useDeleteItem(ws)
  const reload = useItemReload(ws, item, remove.reset)

  function confirm() {
    remove.mutate(item, {
      onSuccess: async () => {
        deletedToast({
          name: item.name,
          undo: async () => {
            await undoDeleteItem(queryClient, ws, item.id, item.version)
            await navigate(`/w/${ws}/items/${item.id}`)
          },
        })
        onOpenChange(false)
        // Rời trang của nó trước rồi mới bỏ khỏi cache, để trang đang mở không tải lại nó.
        await navigate(`/w/${ws}/places/${item.placeId}?tab=items`)
        forgetItem(queryClient, ws, item.id)
      },
    })
  }

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title={`Xoá ${item.name}?`}
      description="Chỉ dùng cho món nhập nhầm. Món hỏng hay bỏ đi thì dùng “Gỡ” để giữ lịch sử."
      confirmLabel="Xoá"
      destructive
      pending={remove.isPending}
      error={remove.error}
      {...reload}
      onConfirm={confirm}
      onClose={remove.reset}
    />
  )
}
