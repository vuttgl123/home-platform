import { useState } from 'react'

import { DialogForm } from '@/components/form/DialogForm'
import { FormDialog } from '@/components/form/FormDialog'
import { writeFailure } from '@/components/form/writeFailure'
import { toast } from '@/components/ui/toast'
import type { PersonSummary } from '@/features/people'

import { useChangeItemOwner } from '../queries'
import type { ItemDetail } from '../types'
import { OwnerField } from './OwnerField'
import { ownerIdOf, type OwnerChoice } from './ownerChoice'
import { useItemReload } from './useItemReload'

/** Đổi chủ của một món chưa gỡ, hoặc trả nó về cho địa điểm. */
export function ChangeOwnerDialog({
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
    <FormDialog open={open} onOpenChange={onOpenChange} size="md" title={`Đổi chủ ${item.name}`}>
      <ChangeOwnerForm ws={ws} item={item} onDone={() => onOpenChange(false)} />
    </FormDialog>
  )
}

function ChangeOwnerForm({ ws, item, onDone }: { ws: string; item: ItemDetail; onDone: () => void }) {
  const [choice, setChoice] = useState<OwnerChoice>(
    item.ownerPersonId
      ? { kind: 'person', person: { id: item.ownerPersonId, fullName: item.ownerName ?? '', version: 0 } as PersonSummary }
      : { kind: 'place' },
  )
  const change = useChangeItemOwner(ws)
  const reload = useItemReload(ws, item, change.reset)
  const chosen = ownerIdOf(choice)
  const unchanged = chosen === (item.ownerPersonId ?? null) || (choice.kind === 'person' && chosen == null)

  function submit(event: React.FormEvent) {
    event.preventDefault()
    change.mutate(
      { item, ownerPersonId: chosen },
      {
        onSuccess: () => {
          toast.add({ title: 'Đã đổi chủ', type: 'success' })
          onDone()
        },
      },
    )
  }

  return (
    <DialogForm
      onSubmit={submit}
      onCancel={onDone}
      submitLabel="Lưu"
      pending={change.isPending}
      disabled={unchanged}
      {...writeFailure(change.error, reload)}
    >
      <OwnerField ws={ws} value={choice} onChange={setChoice} />
    </DialogForm>
  )
}
