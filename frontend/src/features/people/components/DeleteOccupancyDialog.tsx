import { useQueryClient } from '@tanstack/react-query'

import { ConfirmDialog } from '@/components/form/ConfirmDialog'
import { toast } from '@/components/ui/toast'

import { refreshOccupancies, useDeleteOccupancy } from '../queries'
import type { Occupancy } from '../types'
import { STALE_ROW } from './occupancyForm'

/** Xoá một dòng cư trú nhập nhầm. Chuyển đi bình thường thì dùng "Chuyển đi" để giữ lịch sử. */
export function DeleteOccupancyDialog({
  ws,
  occupancy,
  open,
  onOpenChange,
}: {
  ws: string
  occupancy: Occupancy
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()
  const remove = useDeleteOccupancy(ws)
  const error = remove.error ? (remove.error.isVersionConflict ? STALE_ROW : remove.error.detail) : null

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title={`Xoá dòng cư trú của ${occupancy.personFullName} tại ${occupancy.placeName}?`}
      description="Chỉ dùng cho dòng nhập nhầm. Người này chuyển đi thật thì dùng “Chuyển đi” để giữ lại lịch sử."
      confirmLabel="Xoá"
      destructive
      pending={remove.isPending}
      error={error}
      onConfirm={() =>
        remove.mutate(occupancy, {
          onSuccess: () => {
            toast.add({ title: 'Đã xoá dòng cư trú', type: 'success' })
            onOpenChange(false)
          },
          onError: (failure) => {
            if (failure.isVersionConflict) refreshOccupancies(queryClient, ws, occupancy.personId)
          },
        })
      }
      onClose={remove.reset}
    />
  )
}
