import { ConfirmDialog } from '@/components/form/ConfirmDialog'
import { toast } from '@/components/ui/toast'

import { usePutBackItem } from '../queries'
import type { ItemDetail } from '../types'
import { useItemReload } from './useItemReload'

/** Đưa một món đã gỡ trở lại danh sách đang có. */
export function PutBackItemDialog({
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
  const putBack = usePutBackItem(ws)
  const reload = useItemReload(ws, item, putBack.reset)
  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title={`Đưa ${item.name} lại?`}
      description={`Món trở lại danh sách đang có của ${item.placeName}.`}
      confirmLabel="Đưa lại"
      pending={putBack.isPending}
      error={putBack.error}
      {...reload}
      onConfirm={() =>
        putBack.mutate(item, {
          onSuccess: () => {
            toast.add({ title: `Đã đưa ${item.name} lại`, type: 'success' })
            onOpenChange(false)
          },
        })
      }
      onClose={putBack.reset}
    />
  )
}
