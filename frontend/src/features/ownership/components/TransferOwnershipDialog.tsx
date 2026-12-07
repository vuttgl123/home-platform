import { useState } from 'react'

import type { ApiError } from '@/api'
import { DialogForm } from '@/components/form/DialogForm'
import { FormDialog } from '@/components/form/FormDialog'
import { TextField } from '@/components/form/TextField'
import { toast } from '@/components/ui/toast'
import { PersonChoiceField, usePersonChoice } from '@/features/people'
import { todayInBusinessZone } from '@/lib/dates'
import { formatDate } from '@/lib/format'

import { useTransferOwnership } from '../queries'
import type { Ownership } from '../types'
import { formatShare, STALE_ROW } from './ownershipForm'

/** Ngày liền trước của một ngày `YYYY-MM-DD`. */
function dayBefore(date: string): string {
  const day = new Date(`${date}T00:00:00Z`)
  day.setUTCDate(day.getUTCDate() - 1)
  return day.toISOString().slice(0, 10)
}

/**
 * Chuyển nhượng cả dòng sở hữu cho người khác: chủ cũ thôi từ hết ngày hôm trước, người nhận sở hữu
 * cùng tỷ lệ từ ngày chuyển. Dòng tóm tắt nói trước kết quả.
 */
export function TransferOwnershipDialog({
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
      title={`Chuyển nhượng phần của ${ownership.personFullName}`}
      description={ownership.sharePercent != null ? `${formatShare(ownership.sharePercent)} của ${ownership.placeName}` : ownership.placeName}
    >
      <TransferForm ws={ws} ownership={ownership} onDone={() => onOpenChange(false)} />
    </FormDialog>
  )
}

function TransferForm({ ws, ownership, onDone }: { ws: string; ownership: Ownership; onDone: () => void }) {
  const receiver = usePersonChoice(ws)
  const transfer = useTransferOwnership(ws)
  const [day, setDay] = useState(todayInBusinessZone())
  const [documentNo, setDocumentNo] = useState('')
  const [note, setNote] = useState('')
  const [errors, setErrors] = useState<string[]>([])
  const [receiverError, setReceiverError] = useState<string>()
  const [dateError, setDateError] = useState<string>()

  const choice = receiver.choice
  const receiverName = choice == null ? null : choice.kind === 'existing' ? choice.person.fullName : choice.fullName
  const sameAsOwner = choice?.kind === 'existing' && choice.person.id === ownership.personId
  const validDay = day !== '' && day > ownership.startDate
  const summary =
    receiverName && validDay && !sameAsOwner
      ? `${ownership.personFullName} thôi sở hữu từ hết ngày ${formatDate(dayBefore(day))}; ${receiverName} sở hữu ${
          ownership.sharePercent != null ? `${formatShare(ownership.sharePercent)} ` : ''
        }từ ${formatDate(day)}.`
      : null

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    const badReceiver = choice == null ? 'Chọn người nhận' : sameAsOwner ? 'Người nhận phải khác chủ hiện tại' : undefined
    const badDay = validDay ? undefined : `Phải sau ngày bắt đầu sở hữu (${formatDate(ownership.startDate)})`
    setErrors([])
    setReceiverError(badReceiver)
    setDateError(badDay)
    if (badReceiver || badDay) return
    try {
      const person = (await receiver.resolve())!
      await transfer.mutateAsync({
        ownership,
        body: { toPersonId: person.id, transferDate: day, documentNo: documentNo.trim() || undefined, note: note.trim() || undefined },
      })
      toast.add({ title: `Đã chuyển nhượng cho ${person.fullName}`, type: 'success' })
      onDone()
    } catch (error) {
      const apiError = error as ApiError
      setErrors([apiError.isVersionConflict ? STALE_ROW : (apiError.detail ?? String(error))])
    }
  }

  return (
    <DialogForm
      onSubmit={(event) => void submit(event)}
      onCancel={onDone}
      submitLabel="Chuyển nhượng"
      pending={transfer.isPending || receiver.isCreating}
      errors={errors}
      notice={summary && <p className="rounded-lg bg-muted px-3 py-2 text-sm">{summary}</p>}
    >
      <PersonChoiceField ws={ws} state={receiver} label="Chuyển cho" error={receiverError} />
      <TextField label="Ngày chuyển nhượng" type="date" value={day} onChange={(event) => setDay(event.target.value)} error={dateError} />
      <TextField label="Số giấy tờ mới" autoComplete="off" value={documentNo} onChange={(event) => setDocumentNo(event.target.value)} />
      <TextField label="Ghi chú" autoComplete="off" value={note} onChange={(event) => setNote(event.target.value)} />
    </DialogForm>
  )
}
