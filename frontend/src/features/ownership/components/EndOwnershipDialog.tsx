import { useState } from 'react'

import { DialogForm } from '@/components/form/DialogForm'
import { FormDialog } from '@/components/form/FormDialog'
import { TextField } from '@/components/form/TextField'
import { toast } from '@/components/ui/toast'
import { todayInBusinessZone } from '@/lib/dates'
import { formatDate } from '@/lib/format'

import { useEndOwnership } from '../queries'
import type { Ownership } from '../types'
import { STALE_ROW } from './ownershipForm'

/** "Thôi sở hữu": đặt ngày cuối cùng còn sở hữu. Dòng vẫn còn trong lịch sử. */
export function EndOwnershipDialog({
  ws,
  ownership,
  open,
  onOpenChange,
}: {
  ws: string
  ownership: Ownership
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      size="sm"
      title={`${ownership.personFullName} thôi sở hữu`}
      description={`Không còn sở hữu ${ownership.placeName}. Dòng vẫn được giữ trong lịch sử.`}
    >
      <EndForm ws={ws} ownership={ownership} onDone={() => onOpenChange(false)} />
    </FormDialog>
  )
}

function EndForm({ ws, ownership, onDone }: { ws: string; ownership: Ownership; onDone: () => void }) {
  const end = useEndOwnership(ws)
  const [date, setDate] = useState(todayInBusinessZone())
  const [error, setError] = useState<string | null>(null)

  function submit(event: React.FormEvent) {
    event.preventDefault()
    if (date === '') {
      setError('Chọn ngày')
      return
    }
    if (date < ownership.startDate) {
      setError(`Không được trước ngày bắt đầu (${formatDate(ownership.startDate)})`)
      return
    }
    setError(null)
    end.mutate(
      { ownership, endDate: date },
      {
        onSuccess: () => {
          toast.add({ title: `${ownership.personFullName} đã thôi sở hữu`, type: 'success' })
          onDone()
        },
      },
    )
  }

  const serverError = end.error ? (end.error.isVersionConflict ? STALE_ROW : end.error.detail) : null
  return (
    <DialogForm
      onSubmit={submit}
      onCancel={onDone}
      submitLabel="Thôi sở hữu"
      pending={end.isPending}
      errors={serverError ? [serverError] : []}
    >
      <TextField
        label="Ngày cuối cùng còn sở hữu"
        type="date"
        value={date}
        onChange={(event) => setDate(event.target.value)}
        error={error ?? undefined}
      />
    </DialogForm>
  )
}
