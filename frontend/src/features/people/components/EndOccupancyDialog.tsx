import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'

import { DialogForm } from '@/components/form/DialogForm'
import { FormDialog } from '@/components/form/FormDialog'
import { TextField } from '@/components/form/TextField'
import { toast } from '@/components/ui/toast'
import { todayInBusinessZone } from '@/lib/dates'

import { refreshOccupancies, useEndOccupancy } from '../queries'
import type { Occupancy } from '../types'
import { notBefore, STALE_ROW } from './occupancyForm'

/** "Chuyển đi": đặt ngày kết thúc của một dòng cư trú. Dòng vẫn còn trong lịch sử. */
export function EndOccupancyDialog({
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
  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      size="sm"
      title={`${occupancy.personFullName} chuyển đi`}
      description={`Rời ${occupancy.placeName}. Dòng cư trú vẫn được giữ trong lịch sử.`}
    >
      <EndForm ws={ws} occupancy={occupancy} onDone={() => onOpenChange(false)} />
    </FormDialog>
  )
}

function EndForm({ ws, occupancy, onDone }: { ws: string; occupancy: Occupancy; onDone: () => void }) {
  const queryClient = useQueryClient()
  const end = useEndOccupancy(ws)
  const [date, setDate] = useState(todayInBusinessZone())
  const [error, setError] = useState<string | null>(null)

  function submit(event: React.FormEvent) {
    event.preventDefault()
    if (date === '') {
      setError('Chọn ngày chuyển đi')
      return
    }
    if (date < occupancy.startDate) {
      setError(notBefore(occupancy.startDate))
      return
    }
    setError(null)
    end.mutate(
      { occupancy, endDate: date },
      {
        onSuccess: () => {
          toast.add({ title: `${occupancy.personFullName} đã chuyển đi`, type: 'success' })
          onDone()
        },
        onError: (failure) => {
          if (failure.isVersionConflict) refreshOccupancies(queryClient, ws, occupancy.personId)
        },
      },
    )
  }

  const serverError = end.error ? (end.error.isVersionConflict ? STALE_ROW : end.error.detail) : null
  return (
    <DialogForm
      onSubmit={submit}
      onCancel={onDone}
      submitLabel="Chuyển đi"
      pending={end.isPending}
      errors={serverError ? [serverError] : []}
    >
      <TextField
        label="Ngày chuyển đi"
        type="date"
        value={date}
        onChange={(event) => setDate(event.target.value)}
        error={error ?? undefined}
      />
    </DialogForm>
  )
}
