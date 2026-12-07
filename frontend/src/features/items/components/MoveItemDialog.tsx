import { useState } from 'react'

import { DialogForm } from '@/components/form/DialogForm'
import { FormDialog } from '@/components/form/FormDialog'
import { writeFailure } from '@/components/form/writeFailure'
import { toast } from '@/components/ui/toast'
import { PlacePicker, type PlaceChoice } from '@/features/places'

import { useMoveItem } from '../queries'
import type { ItemDetail } from '../types'
import { useItemReload } from './useItemReload'

/** Chuyển một món sang địa điểm khác; vị trí cũ còn trong lịch sử. */
export function MoveItemDialog({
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
  return (
    <FormDialog open={open} onOpenChange={onOpenChange} size="md" title={`Chuyển ${item.name}`}>
      <MoveForm ws={ws} item={item} onDone={() => onOpenChange(false)} />
    </FormDialog>
  )
}

function MoveForm({ ws, item, onDone }: { ws: string; item: ItemDetail; onDone: () => void }) {
  const [target, setTarget] = useState<PlaceChoice | null>(null)
  const move = useMoveItem(ws)
  const reload = useItemReload(ws, item, move.reset)

  function submit(event: React.FormEvent) {
    event.preventDefault()
    if (target?.kind !== 'place') return
    move.mutate(
      { item, placeId: target.place.id },
      {
        onSuccess: (moved) => {
          toast.add({ title: `Đã chuyển ${moved.name} tới ${moved.placeName}`, type: 'success' })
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
      disabled={target?.kind !== 'place'}
      {...writeFailure(move.error, reload)}
    >
      <PlacePicker ws={ws} exclude={[item.placeId]} value={target} onChange={setTarget} label="Tìm địa điểm" />
    </DialogForm>
  )
}
