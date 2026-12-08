import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm, type Resolver } from 'react-hook-form'

import type { ApiError } from '@/api'
import { CodeNote } from '@/components/form/CodeNote'
import { DialogForm } from '@/components/form/DialogForm'
import { FormDialog } from '@/components/form/FormDialog'
import { applyServerErrors } from '@/components/form/serverErrors'
import { useReload } from '@/components/form/useReload'
import { toast } from '@/components/ui/toast'
import type { FieldDef } from '@/features/catalog'
import { PlaceField, type PlaceSearchResult } from '@/features/places'

import { useCreateItem, useFetchFreshItem, useUpdateItem } from '../queries'
import type { ItemDetail } from '../types'
import { emptyItemForm, itemFormSchema, itemFormValues, itemPayload, type ItemFormValues } from './itemForm'
import { ItemFields } from './ItemFields'
import { OwnerField } from './OwnerField'
import { ownerIdOf, type OwnerChoice } from './ownerChoice'
import { useItemFieldDefs } from './useItemFieldDefs'

type Mode = { mode: 'create'; place: { id: string; name: string } | 'choose' } | { mode: 'edit'; item: ItemDetail }

const NO_DEFS: FieldDef[] = []
const FIXED_FIELDS = new Set([
  'categoryId',
  'name',
  'code',
  'quantity',
  'unit',
  'status',
  'placedAt',
  'warrantyUntil',
  'serviceEveryMonths',
  'purchasePrice',
  'purchasedOn',
  'purchasedFrom',
  'description',
])

/**
 * Hộp thoại thêm một món, hoặc sửa một món chưa gỡ.
 *
 * Thêm: `place` là nơi đặt; `'choose'` khi mở từ trang không thuộc địa điểm nào, form có ô chọn nơi đặt.
 */
export function ItemFormDialog({
  ws,
  open,
  onOpenChange,
  ...mode
}: { ws: string; open: boolean; onOpenChange: (open: boolean) => void } & Mode) {
  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={mode.mode === 'create' ? 'Thêm đồ' : 'Sửa món đồ'}
      description={mode.mode === 'create' && mode.place !== 'choose' ? `Đặt ở ${mode.place.name}` : undefined}
    >
      <ItemForm ws={ws} onDone={() => onOpenChange(false)} {...mode} />
    </FormDialog>
  )
}

function ItemForm({ ws, onDone, ...mode }: { ws: string; onDone: () => void } & Mode) {
  const [base, setBase] = useState(mode.mode === 'edit' ? mode.item : null)
  const [defs, setDefs] = useState<FieldDef[]>(NO_DEFS)
  const form = useForm<ItemFormValues>({
    resolver: zodResolver(itemFormSchema(defs)) as Resolver<ItemFormValues>,
    defaultValues: base ? itemFormValues(base, []) : emptyItemForm(),
  })
  const loaded = useItemFieldDefs(ws, form)
  if (loaded.defs !== defs) {
    setDefs(loaded.defs)
  }
  const create = useCreateItem(ws)
  const update = useUpdateItem(ws)
  const fetchFresh = useFetchFreshItem(ws)
  const [formErrors, setFormErrors] = useState<string[]>([])
  const [conflict, setConflict] = useState(false)
  const [owner, setOwner] = useState<OwnerChoice>({ kind: 'place' })
  const choosing = mode.mode === 'create' && mode.place === 'choose'
  const [chosenPlace, setChosenPlace] = useState<PlaceSearchResult | null>(null)
  const [placeError, setPlaceError] = useState<string>()
  const activeKeys = new Set(defs.filter((def) => def.status === 'ACTIVE').map((def) => def.fieldKey))
  const isField = (name: string) =>
    FIXED_FIELDS.has(name) || (name.startsWith('attributes.') && activeKeys.has(name.slice('attributes.'.length)))

  function onError(error: ApiError) {
    if (error.isVersionConflict) {
      setConflict(true)
      return
    }
    setFormErrors(applyServerErrors(error, (name, value) => form.setError(name as keyof ItemFormValues, value), isField))
  }

  const reload = useReload(async () => {
    if (!base) return
    const fresh = await fetchFresh(base.id)
    setBase(fresh)
    form.reset(itemFormValues(fresh, defs), { keepDirtyValues: true })
    setConflict(false)
    update.reset()
  })

  const submit = form.handleSubmit((values) => {
    setFormErrors([])
    const body = itemPayload(values, defs, base)
    if (base) {
      update.mutate(
        // Lệnh sửa ghi đè cả bản ghi: gửi lại cả ảnh bìa, thứ form không có ô.
        { id: base.id, body: { ...body, version: base.version, coverFileId: base.coverFileId ?? undefined } },
        {
          onSuccess: () => {
            toast.add({ title: 'Đã lưu thay đổi', type: 'success' })
            onDone()
          },
          onError,
        },
      )
    } else if (mode.mode === 'create') {
      const place = mode.place === 'choose' ? chosenPlace : mode.place
      if (!place) return
      if (owner.kind === 'person' && owner.person == null) {
        setFormErrors(['Chọn một người'])
        return
      }
      const ownerPersonId = ownerIdOf(owner) ?? undefined
      create.mutate(
        { ...body, placeId: place.id, ownerPersonId },
        {
          onSuccess: (created) => {
            toast.add({ title: created.code ? `Đã thêm ${created.name} (${created.code})` : `Đã thêm ${created.name}`, type: 'success' })
            onDone()
          },
          onError,
        },
      )
    }
  })

  return (
    <DialogForm
      onSubmit={(event) => {
        // Kiểm nơi đặt cùng lúc với các ô khác, để mọi chỗ thiếu hiện trong một lần bấm.
        setPlaceError(choosing && !chosenPlace ? 'Chọn nơi đặt' : undefined)
        void submit(event)
      }}
      onCancel={onDone}
      submitLabel={base ? 'Lưu' : 'Thêm'}
      pending={create.isPending || update.isPending}
      disabled={!loaded.ready}
      conflict={conflict ? reload : null}
      errors={formErrors}
    >
      {choosing && (
        <PlaceField
          ws={ws}
          label="Nơi đặt"
          searchLabel="Tìm nơi đặt"
          required
          error={placeError}
          value={chosenPlace}
          onChange={(place) => {
            setChosenPlace(place)
            setPlaceError(undefined)
          }}
        />
      )}
      <ItemFields ws={ws} form={form} defs={defs} keep={base} />
      <CodeNote code={base ? (base.code ?? null) : undefined} />
      {!base && <OwnerField ws={ws} value={owner} onChange={setOwner} />}
    </DialogForm>
  )
}
