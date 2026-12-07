import { useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'

import { deletedToast } from '@/components/feedback/deletedToast'
import { ConfirmDialog } from '@/components/form/ConfirmDialog'
import { useReload } from '@/components/form/useReload'

import { forgetPlace, undoDeletePlace, useDeletePlace, useFetchFreshPlace } from '../queries'
import { placeUrl } from '../routes'
import type { PlaceDetail } from '../types'

/**
 * Hỏi lại trước khi xoá một địa điểm. Backend chỉ cho xoá khi bên trong không còn chỗ con, người
 * đang ở hay đồ đạc; nếu còn thì lý do hiện nguyên văn. Xoá xong thì về trang của cha.
 */
export function DeletePlaceDialog({
  ws,
  place,
  open,
  onOpenChange,
}: {
  ws: string
  place: PlaceDetail
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const remove = useDeletePlace(ws)
  const fetchFresh = useFetchFreshPlace(ws)
  const reload = useReload(async () => {
    await fetchFresh(place.id)
    remove.reset()
  })

  function confirm() {
    remove.mutate(place, {
      onSuccess: async () => {
        deletedToast({
          name: place.name,
          undo: async () => {
            await undoDeletePlace(queryClient, ws, place.id, place.version)
            await navigate(placeUrl(ws, place.id))
          },
        })
        onOpenChange(false)
        // Rời trang của nó trước rồi mới bỏ khỏi cache, để trang đang mở không tải lại nó.
        await navigate(place.parentId ? placeUrl(ws, place.parentId) : `/w/${ws}`)
        forgetPlace(queryClient, ws, place.id)
      },
    })
  }

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title={`Xoá ${place.name}?`}
      description="Chỉ xoá được khi bên trong không còn chỗ con, người đang ở hay đồ đạc."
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
