import { useState } from 'react'

import { DialogForm } from '@/components/form/DialogForm'
import { FormDialog } from '@/components/form/FormDialog'
import { TextField } from '@/components/form/TextField'
import { writeFailure } from '@/components/form/writeFailure'
import { toast } from '@/components/ui/toast'
import { todayInBusinessZone } from '@/lib/dates'

import { useRemoveItem } from '../queries'
import type { ItemDetail } from '../types'
import { removalDateError } from './itemForm'
import { useItemReload } from './useItemReload'

/** Gỡ một món: nó vẫn hiện trong danh sách "đã gỡ" của địa điểm. */
export function RemoveItemDialog({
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
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      size="sm"
      title={`Gỡ ${item.name}`}
      description={`Món vẫn hiện trong danh sách đã gỡ của ${item.placeName}.`}
    >
      <RemoveForm ws={ws} item={item} onDone={() => onOpenChange(false)} />
    </FormDialog>
  )
}

function RemoveForm({ ws, item, onDone }: { ws: string; item: ItemDetail; onDone: () => void }) {
  const remove = useRemoveItem(ws)
  const [date, setDate] = useState(todayInBusinessZone())
  const [error, setError] = useState<string | null>(null)
  const reload = useItemReload(ws, item, remove.reset)

  function submit(event: React.FormEvent) {
    event.preventDefault()
    const problem = removalDateError(date, item)
    setError(problem)
    if (problem) return
    remove.mutate(
      { item, removedAt: date },
      {
        onSuccess: () => {
          toast.add({ title: `Đã gỡ ${item.name}`, type: 'success' })
          onDone()
        },
      },
    )
  }

  return (
    <DialogForm
      onSubmit={submit}
      onCancel={onDone}
      submitLabel="Gỡ"
      pending={remove.isPending}
      {...writeFailure(remove.error, reload)}
    >
      <TextField label="Ngày gỡ" type="date" value={date} onChange={(event) => setDate(event.target.value)} error={error ?? undefined} />
    </DialogForm>
  )
}
