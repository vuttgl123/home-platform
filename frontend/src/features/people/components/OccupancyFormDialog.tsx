import { zodResolver } from '@hookform/resolvers/zod'
import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'

import type { ApiError } from '@/api'
import { DialogForm } from '@/components/form/DialogForm'
import { FormDialog } from '@/components/form/FormDialog'
import { SelectField } from '@/components/form/SelectField'
import { TextareaField } from '@/components/form/TextareaField'
import { TextField } from '@/components/form/TextField'
import { toast } from '@/components/ui/toast'
import { PlaceField, type PlaceSearchResult } from '@/features/places'
import { todayInBusinessZone } from '@/lib/dates'

import { RELATION_LABEL } from '../labels'
import { refreshOccupancies, useCapacityCheck, useCreateOccupancy, useUpdateOccupancy } from '../queries'
import type { Occupancy, Relation } from '../types'
import { CapacityWarning } from './CapacityWarning'
import { occupancyFormSchema, STALE_ROW, type OccupancyFormValues } from './occupancyForm'
import { PersonChoiceField } from './PersonChoiceField'
import { usePersonChoice } from './personChoice'

type Mode =
  | { mode: 'create'; place?: { id: string; name: string }; person?: { id: string; fullName: string } }
  | { mode: 'edit'; occupancy: Occupancy }

function titleOf(mode: Mode): string {
  if (mode.mode === 'edit') return 'Sửa cư trú'
  return mode.place ? 'Thêm người ở' : 'Thêm nơi ở'
}

/** Người hay địa điểm đã biết trước, đặt dưới tiêu đề. */
function subjectOf(mode: Mode): string | undefined {
  if (mode.mode === 'edit') return `${mode.occupancy.personFullName} tại ${mode.occupancy.placeName}`
  return mode.place ? `Tại ${mode.place.name}` : mode.person?.fullName
}

/**
 * Hộp thoại thêm hoặc sửa một dòng cư trú. Thêm từ một địa điểm thì chọn người (hoặc tạo người
 * mới ngay trong form); thêm từ trang một người thì chọn địa điểm.
 */
export function OccupancyFormDialog({
  ws,
  open,
  onOpenChange,
  ...mode
}: { ws: string; open: boolean; onOpenChange: (open: boolean) => void } & Mode) {
  return (
    <FormDialog open={open} onOpenChange={onOpenChange} title={titleOf(mode)} description={subjectOf(mode)}>
      <OccupancyForm ws={ws} onDone={() => onOpenChange(false)} {...mode} />
    </FormDialog>
  )
}

function OccupancyForm({ ws, onDone, ...mode }: { ws: string; onDone: () => void } & Mode) {
  const queryClient = useQueryClient()
  const editing = mode.mode === 'edit' ? mode.occupancy : null
  const fixedPlace = mode.mode === 'create' ? mode.place : null
  const fixedPerson = mode.mode === 'create' ? mode.person : null
  const person = usePersonChoice(ws)
  const [place, setPlace] = useState<PlaceSearchResult | null>(null)
  const [missing, setMissing] = useState<{ person?: string; place?: string }>({})
  const [formErrors, setFormErrors] = useState<string[]>([])
  const form = useForm<OccupancyFormValues>({
    resolver: zodResolver(occupancyFormSchema),
    defaultValues: editing
      ? { relation: editing.relation, startDate: editing.startDate, endDate: editing.endDate ?? '', note: editing.note ?? '' }
      : { relation: 'RESIDENT', startDate: todayInBusinessZone(), endDate: '', note: '' },
  })
  const create = useCreateOccupancy(ws)
  const update = useUpdateOccupancy(ws)
  // Địa điểm của dòng: đã cho sẵn, vừa chọn, hoặc của dòng đang sửa.
  const target = editing
    ? { id: editing.placeId, name: editing.placeName }
    : (fixedPlace ?? place)
  const [startDate, endDate] = useWatch({ control: form.control, name: ['startDate', 'endDate'] })
  const capacity = useCapacityCheck(ws, target?.id ?? null, {
    startDate,
    endDate: endDate || undefined,
    excludeOccupancyId: editing?.id,
  })
  const pending = person.isCreating || create.isPending || update.isPending
  // "Chủ" ghi ở phần Sở hữu; chỉ dòng cư trú cũ đang là "Chủ" còn giữ lựa chọn này khi sửa.
  const relations = (Object.keys(RELATION_LABEL) as Relation[]).filter(
    (relation) => relation !== 'OWNER' || editing?.relation === 'OWNER',
  )

  function fail(error: unknown) {
    const apiError = error as ApiError
    if (apiError.isVersionConflict) {
      setFormErrors([STALE_ROW])
      if (editing) refreshOccupancies(queryClient, ws, editing.personId)
    } else {
      setFormErrors([apiError.detail ?? String(error)])
    }
  }

  /** Người và địa điểm phải chọn mà chưa chọn. */
  function missingChoices() {
    if (editing) return {}
    return {
      person: !fixedPerson && person.choice == null ? 'Chọn một người, hoặc thêm người mới' : undefined,
      place: target == null ? 'Chọn một địa điểm' : undefined,
    }
  }

  const submit = form.handleSubmit(async (values) => {
    setFormErrors([])
    const common = {
      relation: values.relation,
      startDate: values.startDate,
      endDate: values.endDate || undefined,
      note: values.note || undefined,
    }
    try {
      if (editing) {
        await update.mutateAsync({ id: editing.id, body: { ...common, version: editing.version } })
        toast.add({ title: 'Đã lưu thay đổi', type: 'success' })
        onDone()
        return
      }
      if (target == null) return
      const personId = fixedPerson?.id ?? (await person.resolve())?.id
      if (personId == null) return
      const created = await create.mutateAsync({ ...common, placeId: target.id, personId })
      toast.add({ title: `Đã thêm ${created.personFullName} ở ${created.placeName}`, type: 'success' })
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
      notice={target && <CapacityWarning placeName={target.name} check={capacity.data} />}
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
      <SelectField
        label="Quan hệ"
        options={relations.map((relation) => ({ value: relation, label: RELATION_LABEL[relation] }))}
        {...form.register('relation')}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Từ ngày" type="date" required error={errors.startDate?.message} {...form.register('startDate')} />
        <TextField
          label="Tới ngày"
          type="date"
          description="Để trống nếu vẫn đang ở"
          error={errors.endDate?.message}
          {...form.register('endDate')}
        />
      </div>
      <TextareaField label="Ghi chú" rows={2} error={errors.note?.message} {...form.register('note')} />
    </DialogForm>
  )
}
