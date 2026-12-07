import { useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'

import { deletedToast } from '@/components/feedback/deletedToast'
import { ConfirmDialog } from '@/components/form/ConfirmDialog'
import { useReload } from '@/components/form/useReload'

import { forgetPerson, undoDeletePerson, useDeletePerson, useFetchFreshPerson } from '../queries'
import type { PersonDetail } from '../types'

/** Hỏi lại trước khi xoá hồ sơ; chỉ xoá được khi người đó không còn đang ở hay sắp đến ở đâu. */
export function DeletePersonDialog({
  ws,
  person,
  open,
  onOpenChange,
}: {
  ws: string
  person: PersonDetail
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const remove = useDeletePerson(ws)
  const fetchFresh = useFetchFreshPerson(ws)
  const reload = useReload(async () => {
    await fetchFresh(person.id)
    remove.reset()
  })

  function confirm() {
    remove.mutate(person, {
      onSuccess: async () => {
        deletedToast({
          name: person.fullName,
          undo: async () => {
            await undoDeletePerson(queryClient, ws, person.id, person.version)
            await navigate(`/w/${ws}/people/${person.id}`)
          },
        })
        onOpenChange(false)
        // Rời trang của họ trước rồi mới bỏ khỏi cache, để trang đang mở không tải lại họ.
        await navigate(`/w/${ws}/people`)
        forgetPerson(queryClient, ws, person.id)
      },
    })
  }

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title={`Xoá ${person.fullName}?`}
      description="Chỉ xoá được khi người này không còn đang ở hay sắp đến ở đâu. Những nơi đã rời vẫn còn trong lịch sử."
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
