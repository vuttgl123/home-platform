import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm, useWatch, type Resolver } from 'react-hook-form'
import { useNavigate } from 'react-router'

import type { ApiError } from '@/api'
import { CodeNote } from '@/components/form/CodeNote'
import { DialogForm } from '@/components/form/DialogForm'
import { FormDialog } from '@/components/form/FormDialog'
import { SelectField } from '@/components/form/SelectField'
import { applyServerErrors } from '@/components/form/serverErrors'
import { TextareaField } from '@/components/form/TextareaField'
import { TextField } from '@/components/form/TextField'
import { useReload } from '@/components/form/useReload'
import { FieldGroup } from '@/components/ui/field'
import { toast } from '@/components/ui/toast'
import { AttributeFields, attributePayload, useFieldDefs, usePlaceTypes, type FieldDef } from '@/features/catalog'

import { PLACE_STATUS_LABEL } from '../labels'
import { useCreatePlace, useFetchFreshPlace, useUpdatePlace } from '../queries'
import { placeUrl } from '../routes'
import type { PlaceDetail, PlaceSearchResult } from '../types'
import { PlaceField } from './PlaceField'
import { capacityValue, placeFormSchema, placeFormValues, suggestedTypeId, type PlaceFormValues } from './placeForm'

type Mode = { mode: 'create'; parent: PlaceDetail | null | 'choose' } | { mode: 'edit'; place: PlaceDetail }

const NO_DEFS: FieldDef[] = []

const FIXED_FIELDS = new Set(['placeTypeId', 'name', 'status', 'capacity', 'description'])

const STATUS_OPTIONS = (['ACTIVE', 'INACTIVE'] as const).map((status) => ({ value: status, label: PLACE_STATUS_LABEL[status] }))

/**
 * Hộp thoại thêm hoặc sửa một địa điểm.
 *
 * - Thêm: `parent` là địa điểm sẽ chứa nó (`null`: cấp cao nhất; `'choose'`: chọn ngay trong form, bỏ
 *   trống là cấp cao nhất). Thêm xong thì tới trang của nó.
 * - Sửa: gửi kèm `version` lúc mở form. Gặp 409 "đã có người sửa" thì form giữ nguyên chữ đã
 *   nhập và cho tải bản mới.
 */
export function PlaceFormDialog({
  ws,
  open,
  onOpenChange,
  ...mode
}: { ws: string; open: boolean; onOpenChange: (open: boolean) => void } & Mode) {
  const parent = mode.mode === 'create' && mode.parent !== 'choose' ? mode.parent : null
  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={mode.mode === 'create' ? 'Thêm địa điểm' : 'Sửa địa điểm'}
      description={parent ? `Nằm trong ${parent.name}` : undefined}
    >
      <PlaceForm ws={ws} onDone={() => onOpenChange(false)} {...mode} />
    </FormDialog>
  )
}

function PlaceForm({ ws, onDone, ...mode }: { ws: string; onDone: () => void } & Mode) {
  const navigate = useNavigate()
  const types = usePlaceTypes(ws).data ?? []
  const choosing = mode.mode === 'create' && mode.parent === 'choose'
  const fixedParent = mode.mode === 'create' && mode.parent !== 'choose' ? mode.parent : null
  const [chosenParent, setChosenParent] = useState<PlaceSearchResult | null>(null)
  // Bản đang sửa; đổi khi người dùng tải bản mới sau một lần 409.
  const [base, setBase] = useState(mode.mode === 'edit' ? mode.place : null)

  // Mục tuỳ biến phụ thuộc loại đang chọn, nên schema được dựng lại mỗi lần render; React Hook
  // Form dùng `resolver` của lần render gần nhất.
  const [defs, setDefs] = useState<FieldDef[]>([])
  const form = useForm<PlaceFormValues>({
    resolver: zodResolver(placeFormSchema(defs)) as Resolver<PlaceFormValues>,
    defaultValues: base
      ? placeFormValues(base, [])
      : {
          placeTypeId: suggestedTypeId(types, fixedParent?.placeTypeId ?? null),
          name: '',
          status: 'ACTIVE',
          capacity: '',
          description: '',
          attributes: {},
        },
  })
  const { errors, dirtyFields } = form.formState
  const typeId = useWatch({ control: form.control, name: 'placeTypeId' })
  const fieldDefs = useFieldDefs(ws, 'PLACE', typeId || undefined)
  const loadedDefs = fieldDefs.data ?? NO_DEFS
  if (loadedDefs !== defs) {
    setDefs(loadedDefs)
  }

  const create = useCreatePlace(ws)
  const update = useUpdatePlace(ws)
  const fetchFresh = useFetchFreshPlace(ws)
  const [formErrors, setFormErrors] = useState<string[]>([])
  const [conflict, setConflict] = useState(false)
  const reload = useReload(async () => {
    if (!base) return
    const fresh = await fetchFresh(base.id)
    setBase(fresh)
    // Ô người dùng đã sửa giữ nguyên; ô chưa đụng tới nhận giá trị mới.
    form.reset(placeFormValues(fresh, defs), { keepDirtyValues: true })
    setConflict(false)
    update.reset()
  })

  const typeOptions = [...types]
    .filter((type) => type.status === 'ACTIVE' || type.id === base?.placeTypeId)
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((type) => ({ value: type.id, label: type.status === 'ARCHIVED' ? `${type.name} (đã lưu trữ)` : type.name }))
  const activeKeys = new Set(defs.filter((def) => def.status === 'ACTIVE').map((def) => def.fieldKey))
  const isField = (name: string) =>
    FIXED_FIELDS.has(name) || (name.startsWith('attributes.') && activeKeys.has(name.slice('attributes.'.length)))

  /** Đổi nơi chứa thì đổi luôn loại gợi ý (trong toà nhà là tầng), trừ khi người dùng đã tự chọn loại. */
  function chooseParent(parent: PlaceSearchResult | null) {
    setChosenParent(parent)
    if (!dirtyFields.placeTypeId) {
      form.resetField('placeTypeId', { defaultValue: suggestedTypeId(types, parent?.placeTypeId ?? null) })
    }
  }

  function onError(error: ApiError) {
    if (error.isVersionConflict) {
      setConflict(true)
      return
    }
    setFormErrors(applyServerErrors(error, (name, value) => form.setError(name as keyof PlaceFormValues, value), isField))
  }

  const submit = form.handleSubmit((values) => {
    setFormErrors([])
    const common = {
      placeTypeId: values.placeTypeId,
      name: values.name,
      status: values.status,
      capacity: capacityValue(values.capacity),
      description: values.description || undefined,
      attributes: attributePayload(defs, values.attributes, base?.attributes ?? null) ?? undefined,
    }
    if (base) {
      update.mutate(
        // Lệnh sửa ghi đè cả bản ghi: gửi lại cả những trường form không có ô (ảnh bìa).
        { id: base.id, body: { ...common, version: base.version, coverFileId: base.coverFileId ?? undefined } },
        {
          onSuccess: () => {
            toast.add({ title: 'Đã lưu thay đổi', type: 'success' })
            onDone()
          },
          onError,
        },
      )
    } else {
      create.mutate(
        { ...common, parentId: (fixedParent ?? chosenParent)?.id },
        {
          onSuccess: (created) => {
            toast.add({ title: created.code ? `Đã thêm ${created.name} (${created.code})` : `Đã thêm ${created.name}`, type: 'success' })
            onDone()
            void navigate(placeUrl(ws, created.id))
          },
          onError,
        },
      )
    }
  })

  return (
    <DialogForm
      onSubmit={submit}
      onCancel={onDone}
      submitLabel={base ? 'Lưu' : 'Thêm'}
      pending={create.isPending || update.isPending}
      // Chưa biết mục tuỳ biến của loại đang chọn thì chưa gửi được: gửi lúc đó sẽ làm mất giá trị của chúng.
      disabled={typeId !== '' && !fieldDefs.isSuccess}
      conflict={conflict ? reload : null}
      errors={formErrors}
    >
      <FieldGroup className="gap-4">
        {choosing && (
          <PlaceField
            ws={ws}
            label="Nằm trong"
            searchLabel="Tìm nơi chứa"
            hint="Bỏ trống nếu là toà nhà hoặc chỗ ở cấp cao nhất"
            value={chosenParent}
            onChange={chooseParent}
          />
        )}
        <SelectField label="Loại" options={typeOptions} error={errors.placeTypeId?.message} {...form.register('placeTypeId')} />
        <TextField label="Tên" required autoComplete="off" error={errors.name?.message} {...form.register('name')} />
        <CodeNote code={base ? (base.code ?? null) : undefined} />
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField label="Trạng thái" options={STATUS_OPTIONS} {...form.register('status')} />
          <TextField
            label="Sức chứa (người)"
            type="number"
            inputMode="numeric"
            min={0}
            max={9999}
            step={1}
            description="Bỏ trống nếu không giới hạn"
            error={errors.capacity?.message}
            {...form.register('capacity')}
          />
        </div>
        <TextareaField label="Mô tả" rows={3} error={errors.description?.message} {...form.register('description')} />
        <AttributeFields defs={defs} control={form.control} stored={base?.attributes} />
      </FieldGroup>
    </DialogForm>
  )
}
