import { useState } from 'react'

import { DialogForm } from '@/components/form/DialogForm'
import { FormDialog } from '@/components/form/FormDialog'
import { useReload } from '@/components/form/useReload'
import { writeFailure } from '@/components/form/writeFailure'
import { toast } from '@/components/ui/toast'

import { useFetchFreshPlace, useMovePlace } from '../queries'
import type { PlaceDetail } from '../types'
import { PlacePicker, type PlaceChoice } from './PlacePicker'

/**
 * Chuyển một địa điểm (cùng mọi thứ bên trong) sang chỗ khác: tìm chỗ mới theo tên, hoặc đưa
 * lên cấp cao nhất. Chuyển vào chính nó hay con cháu của nó bị backend chặn, lỗi hiện nguyên văn.
 */
export function MovePlaceDialog({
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
  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      size="md"
      title={`Di chuyển ${place.name}`}
      description="Mọi chỗ, người và đồ đạc bên trong đi theo nó."
    >
      <MoveForm ws={ws} place={place} onDone={() => onOpenChange(false)} />
    </FormDialog>
  )
}

function MoveForm({ ws, place, onDone }: { ws: string; place: PlaceDetail; onDone: () => void }) {
  const [target, setTarget] = useState<PlaceChoice | null>(null)
  const move = useMovePlace(ws)
  const fetchFresh = useFetchFreshPlace(ws)
  const reload = useReload(async () => {
    await fetchFresh(place.id)
    move.reset()
  })

  function submit(event: React.FormEvent) {
    event.preventDefault()
    if (target == null) return
    move.mutate(
      { place, parentId: target.kind === 'top' ? null : target.place.id },
      {
        onSuccess: (moved) => {
          toast.add({ title: `Đã chuyển ${moved.name}`, type: 'success' })
          onDone()
        },
      },
    )
  }

  return (
    <DialogForm
      onSubmit={submit}
      onCancel={onDone}
      submitLabel="Chuyển"
      pending={move.isPending}
      disabled={target == null}
      {...writeFailure(move.error, reload)}
    >
      {/* Không gợi ý chính nó, cũng không gợi ý chỗ đang chứa nó (chuyển vào đó là không đổi gì). */}
      <PlacePicker
        ws={ws}
        exclude={[place.id, place.parentId]}
        allowTop={place.parentId != null}
        value={target}
        onChange={setTarget}
      />
    </DialogForm>
  )
}
