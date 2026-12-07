import { ReissueCodeDialog } from '@/components/form/ReissueCodeDialog'
import { toast } from '@/components/ui/toast'

import { useReissueItemCode } from '../queries'
import type { ItemDetail } from '../types'
import { useItemReload } from './useItemReload'

/** "Cấp mã mới" (hoặc "Cấp mã" khi chưa có) cho một món đồ chưa gỡ. */
export function ReissueItemCodeDialog({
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
  const reissue = useReissueItemCode(ws)
  const reload = useItemReload(ws, item, reissue.reset)

  return (
    <ReissueCodeDialog
      open={open}
      onOpenChange={onOpenChange}
      name={item.name}
      code={item.code ?? null}
      pending={reissue.isPending}
      error={reissue.error}
      reload={reload}
      onConfirm={() =>
        reissue.mutate(item, {
          onSuccess: (updated) => {
            toast.add({ title: `Mã mới: ${updated.code}`, type: 'success' })
            onOpenChange(false)
          },
        })
      }
      onClose={reissue.reset}
    />
  )
}
