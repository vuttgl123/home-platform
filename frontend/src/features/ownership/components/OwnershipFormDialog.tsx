import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'

import type { ApiError } from '@/api'
import { DialogForm } from '@/components/form/DialogForm'
import { FormDialog } from '@/components/form/FormDialog'
import { TextField } from '@/components/form/TextField'
import { toast } from '@/components/ui/toast'
import { PersonChoiceField, usePersonChoice } from '@/features/people'
import { PlaceField, type PlaceSearchResult } from '@/features/places'
import { todayInBusinessZone } from '@/lib/dates'

import { useCreateOwnership, useUpdateOwnership } from '../queries'
import type { Ownership } from '../types'
import { formatShare, ownershipFormSchema, parseShare, STALE_ROW, type OwnershipFormValues } from './ownershipForm'

type Mode =
  | { mode: 'create'; place?: { id: string; name: string }; person?: { id: string; fullName: string } }
  | { mode: 'edit'; ownership: Ownership }

function titleOf(mode: Mode): string {
  if (mode.mode === 'edit') return 'Sửa sở hữu'
  return mode.place ? 'Thêm chủ' : 'Thêm chỗ sở hữu'
}

/** Người hay địa điểm đã biết trước, đặt dưới tiêu đề. */
function subjectOf(mode: Mode): string | undefined {
  if (mode.mode === 'edit') return `${mode.ownership.personFullName} tại ${mode.ownership.placeName}`
  return mode.place ? `Tại ${mode.place.name}` : mode.person?.fullName
}

/**
 * Hộp thoại thêm hoặc sửa một dòng sở hữu. Thêm từ một địa điểm thì chọn người (hoặc tạo người mới
 * ngay trong form); thêm từ trang một người thì chọn địa điểm.
 */
export function OwnershipFormDialog({
  ws,
  open,
  onOpenChange,
  ...mode
}: { ws: string; open: boolean; onOpenChange: (open: boolean) => void } & Mode) {
  return (
    <FormDialog open={open} onOpenChange={onOpenChange} title={titleOf(mode)} description={subjectOf(mode)}>
      <OwnershipForm ws={ws} onDone={() => onOpenChange(false)} {...mode} />
    </FormDialog>
  )
}

function OwnershipForm({ ws, onDone, ...mode }: { ws: string; onDone: () => void } & Mode) {
  const editing = mode.mode === 'edit' ? mode.ownership : null
  const fixedPlace = mode.mode === 'create' ? mode.place : null
  const fixedPerson = mode.mode === 'create' ? mode.person : null
  const person = usePersonChoice(ws)
  const [place, setPlace] = useState<PlaceSearchResult | null>(null)
  const [missing, setMissing] = useState<{ person?: string; place?: string }>({})
  const [formErrors, setFormErrors] = useState<string[]>([])
  const form = useForm<OwnershipFormValues>({
    resolver: zodResolver(ownershipFormSchema),
    defaultValues: editing
      ? {
          sharePercent: editing.sharePercent != null ? formatShare(editing.sharePercent).replace('%', '') : '',
          startDate: editing.startDate,
          endDate: editing.endDate ?? '',
          documentNo: editing.documentNo ?? '',
          note: editing.note ?? '',
        }
      : { sharePercent: '', startDate: todayInBusinessZone(), endDate: '', documentNo: '', note: '' },
  })
  const create = useCreateOwnership(ws)
  const update = useUpdateOwnership(ws)
  const placeId = fixedPlace?.id ?? place?.id
  const pending = person.isCreating || create.isPending || update.isPending

  function fail(error: unknown) {
    const apiError = error as ApiError
    setFormErrors([apiError.isVersionConflict ? STALE_ROW : (apiError.detail ?? String(error))])
  }

  /** Người và địa điểm phải chọn mà chưa chọn. */
  function missingChoices() {
    if (editing) return {}
    return {
      person: !fixedPerson && person.choice == null ? 'Chọn một người, hoặc thêm người mới' : undefined,
      place: placeId == null ? 'Chọn một địa điểm' : undefined,
    }
  }

  const submit = form.handleSubmit(async (values) => {
    setFormErrors([])
    const share = parseShare(values.sharePercent)
    const common = {
      sharePercent: share === 'invalid' || share == null ? undefined : share,
      startDate: values.startDate,
      endDate: values.endDate || undefined,
      documentNo: values.documentNo.trim() || undefined,
      note: values.note.trim() || undefined,
    }
    try {
      if (editing) {
        await update.mutateAsync({ id: editing.id, body: { ...common, version: editing.version } })
        toast.add({ title: 'Đã lưu thay đổi', type: 'success' })
        onDone()
        return
      }
      if (placeId == null) return
      const personId = fixedPerson?.id ?? (await person.resolve())?.id
      if (personId == null) return
      const created = await create.mutateAsync({ ...common, placeId, personId })
      toast.add({ title: `Đã thêm ${created.personFullName} sở hữu ${created.placeName}`, type: 'success' })
      onDone()
    } catch (error) {
      fail(error)
    }
  })

  const { errors } = form.formState
  return (
    <DialogForm
      onSubmit={(event) => {
        // Kiểm người và địa điểm cùng lúc với các ô khác, để mọi chỗ thiếu hiện trong một lần bấm.
        setMissing(missingChoices())
        void submit(event)
      }}
      onCancel={onDone}
      submitLabel={editing ? 'Lưu' : 'Thêm'}
      pending={pending}
      errors={formErrors}
    >
      {mode.mode === 'create' && !fixedPerson && (
        <PersonChoiceField ws={ws} state={person} error={person.choice == null ? missing.person : undefined} />
      )}
      {mode.mode === 'create' && !fixedPlace && (
        <PlaceField
          ws={ws}
          label="Địa điểm"
          searchLabel="Tìm địa điểm"
          required
          error={place == null ? missing.place : undefined}
          value={place}
          onChange={setPlace}
        />
      )}
      <TextField
        label="Tỷ lệ (%)"
        inputMode="decimal"
        autoComplete="off"
        description="Để trống nếu không ghi tỷ lệ."
        error={errors.sharePercent?.message}
        {...form.register('sharePercent')}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Từ ngày" type="date" required error={errors.startDate?.message} {...form.register('startDate')} />
        <TextField
          label="Tới ngày"
          type="date"
          description="Để trống nếu vẫn đang sở hữu"
          error={errors.endDate?.message}
          {...form.register('endDate')}
        />
      </div>
      <TextField label="Số giấy tờ" autoComplete="off" error={errors.documentNo?.message} {...form.register('documentNo')} />
      <TextField label="Ghi chú" autoComplete="off" error={errors.note?.message} {...form.register('note')} />
    </DialogForm>
  )
}
