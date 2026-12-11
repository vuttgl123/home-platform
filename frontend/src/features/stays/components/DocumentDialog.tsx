import { useQueryClient } from '@tanstack/react-query'
import { useId, useState } from 'react'

import { DialogForm } from '@/components/form/DialogForm'
import { FormDialog } from '@/components/form/FormDialog'
import { TextareaField } from '@/components/form/TextareaField'
import { TextField } from '@/components/form/TextField'
import { useReload } from '@/components/form/useReload'
import { writeFailure } from '@/components/form/writeFailure'
import { toast } from '@/components/ui/toast'
import { addDays } from '@/lib/dates'
import { BAD_MONEY, groupDigits, parseMoneyText } from '@/lib/money'

import { stayKeys, useAddDocument, useRenewDocument, useUpdateDocument } from '../queries'
import type { StayDocument, StayDocumentBody } from '../types'
import { endBefore, hasErrors, optional } from './stayForm'

/** Gợi ý cho ô Loại; gõ loại khác cũng được (H12). */
const DOC_TYPES = ['Hợp đồng', 'Tạm trú']

/** `add` là giấy tờ mới; `edit` sửa lỗi gõ của dòng; `renew` tạo dòng mới thay dòng cũ, dòng cũ vẫn tra được (H12). */
export type DocumentMode = { kind: 'add' } | { kind: 'edit'; document: StayDocument } | { kind: 'renew'; document: StayDocument }

const TITLE = { add: 'Thêm giấy tờ', edit: 'Sửa giấy tờ', renew: 'Gia hạn giấy tờ' } as const
const SUBMIT = { add: 'Thêm', edit: 'Lưu', renew: 'Gia hạn' } as const
const DONE = { add: 'Đã thêm giấy tờ', edit: 'Đã lưu giấy tờ', renew: 'Đã gia hạn giấy tờ' } as const

/** Thêm, sửa hay gia hạn một giấy tờ của lượt (spec Đợt 13, H12). */
export function DocumentDialog({
  ws,
  occupancyId,
  mode,
  open,
  onOpenChange,
}: {
  ws: string
  occupancyId: string
  mode: DocumentMode
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  return (
    <FormDialog open={open} onOpenChange={onOpenChange} size="md" title={TITLE[mode.kind]}>
      <DocumentForm ws={ws} occupancyId={occupancyId} mode={mode} onDone={() => onOpenChange(false)} />
    </FormDialog>
  )
}

/** Giá trị ban đầu: gia hạn giữ loại, số, tiền cọc, ghi chú; ngày hiệu lực mới bắt đầu sau ngày hết hạn cũ. */
function initial(mode: DocumentMode) {
  if (mode.kind === 'add') return { docType: '', refNo: '', validFrom: '', validUntil: '', deposit: '', note: '' }
  const { document } = mode
  const renew = mode.kind === 'renew'
  return {
    docType: document.docType,
    refNo: document.refNo ?? '',
    validFrom: renew ? (document.validUntil ? addDays(document.validUntil, 1) : '') : (document.validFrom ?? ''),
    validUntil: renew ? '' : (document.validUntil ?? ''),
    deposit: document.deposit ? groupDigits(document.deposit) : '',
    note: document.note ?? '',
  }
}

function DocumentForm({ ws, occupancyId, mode, onDone }: { ws: string; occupancyId: string; mode: DocumentMode; onDone: () => void }) {
  const add = useAddDocument(ws)
  const update = useUpdateDocument(ws)
  const renew = useRenewDocument(ws)
  const write = mode.kind === 'add' ? add : mode.kind === 'edit' ? update : renew
  const queryClient = useQueryClient()
  // Dòng vừa bị người khác sửa hay gia hạn: đọc lại danh sách rồi đóng, lần mở sau soạn trên bản mới.
  const reload = useReload(async () => {
    await queryClient.invalidateQueries({ queryKey: stayKeys.documents(ws, occupancyId) })
    onDone()
  })
  const typesId = useId()
  const [values, setValues] = useState(() => initial(mode))
  const [errors, setErrors] = useState<Record<string, string | undefined>>({})
  const set = (field: keyof typeof values) => (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setValues((current) => ({ ...current, [field]: event.target.value }))

  function submit(event: React.FormEvent) {
    event.preventDefault()
    const deposit = parseMoneyText(values.deposit)
    const found = {
      docType: values.docType.trim() === '' ? 'Nhập loại giấy tờ' : undefined,
      validUntil: endBefore(values.validFrom, values.validUntil),
      deposit: deposit === undefined ? BAD_MONEY : undefined,
    }
    setErrors(found)
    if (hasErrors(found)) return
    const body: StayDocumentBody = {
      docType: values.docType.trim(),
      refNo: optional(values.refNo),
      validFrom: values.validFrom || undefined,
      validUntil: values.validUntil || undefined,
      deposit: deposit ?? undefined,
      note: optional(values.note),
    }
    const onSuccess = () => {
      toast.add({ title: DONE[mode.kind], type: 'success' })
      onDone()
    }
    if (mode.kind === 'add') add.mutate({ occupancyId, body }, { onSuccess })
    else if (mode.kind === 'edit') update.mutate({ id: mode.document.id, body: { version: mode.document.version, ...body } }, { onSuccess })
    else renew.mutate({ id: mode.document.id, body: { version: mode.document.version, ...body } }, { onSuccess })
  }

  return (
    <DialogForm onSubmit={submit} onCancel={onDone} submitLabel={SUBMIT[mode.kind]} pending={write.isPending} {...writeFailure(write.error, reload)}>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label="Loại"
          required
          maxLength={100}
          list={typesId}
          value={values.docType}
          onChange={set('docType')}
          error={errors.docType}
        />
        <datalist id={typesId}>
          {DOC_TYPES.map((type) => (
            <option key={type} value={type} />
          ))}
        </datalist>
        <TextField label="Số tham chiếu" maxLength={100} value={values.refNo} onChange={set('refNo')} />
        <TextField label="Ngày hiệu lực" type="date" value={values.validFrom} onChange={set('validFrom')} />
        <TextField label="Ngày hết hạn" type="date" value={values.validUntil} onChange={set('validUntil')} error={errors.validUntil} />
      </div>
      <TextField
        label="Tiền cọc (₫)"
        inputMode="numeric"
        value={values.deposit}
        onChange={set('deposit')}
        onBlur={() => {
          const digits = parseMoneyText(values.deposit)
          if (digits) setValues((current) => ({ ...current, deposit: groupDigits(digits) }))
        }}
        error={errors.deposit}
        description="Tiền cọc theo giấy tờ này, nếu có"
      />
      <TextareaField label="Ghi chú" rows={2} maxLength={500} value={values.note} onChange={set('note')} />
    </DialogForm>
  )
}
