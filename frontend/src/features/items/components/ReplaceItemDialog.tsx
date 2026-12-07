import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm, type Resolver } from 'react-hook-form'
import { useNavigate } from 'react-router'

import { DialogForm } from '@/components/form/DialogForm'
import { FormDialog } from '@/components/form/FormDialog'
import { SwitchField } from '@/components/form/SwitchField'
import { TextField } from '@/components/form/TextField'
import { writeFailure } from '@/components/form/writeFailure'
import { toast } from '@/components/ui/toast'
import type { FieldDef } from '@/features/catalog'
import { PlaceField, type PlaceSearchResult } from '@/features/places'
import { todayInBusinessZone } from '@/lib/dates'

import { useReplaceItem } from '../queries'
import type { ItemDetail } from '../types'
import { emptyItemForm, itemFormSchema, itemPayload, removalDateError, type ItemFormValues } from './itemForm'
import { ItemFields } from './ItemFields'
import { useItemFieldDefs } from './useItemFieldDefs'
import { useItemReload } from './useItemReload'

const NO_DEFS: FieldDef[] = []

/**
 * Thay một món: gỡ nó và tạo món thay nó trong một bước. Món mới mặc định giống món cũ (nhóm, tên,
 * số lượng, đơn vị) và ở cùng chỗ; xong thì tới trang của món mới.
 */
export function ReplaceItemDialog({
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
      title={`Thay ${item.name}`}
      description="Món cũ được gỡ và trỏ tới món mới; cả hai đều còn trong lịch sử."
    >
      <ReplaceForm ws={ws} item={item} onDone={() => onOpenChange(false)} />
    </FormDialog>
  )
}

function ReplaceForm({ ws, item, onDone }: { ws: string; item: ItemDetail; onDone: () => void }) {
  const navigate = useNavigate()
  const [defs, setDefs] = useState<FieldDef[]>(NO_DEFS)
  const form = useForm<ItemFormValues>({
    resolver: zodResolver(itemFormSchema(defs)) as Resolver<ItemFormValues>,
    defaultValues: {
      ...emptyItemForm(),
      categoryId: item.categoryId ?? '',
      name: item.name,
      quantity: String(item.quantity),
      unit: item.unit ?? '',
    },
  })
  const loaded = useItemFieldDefs(ws, form)
  if (loaded.defs !== defs) {
    setDefs(loaded.defs)
  }
  const [removedAt, setRemovedAt] = useState(todayInBusinessZone())
  const [dateError, setDateError] = useState<string | null>(null)
  const [elsewhere, setElsewhere] = useState(false)
  const [target, setTarget] = useState<PlaceSearchResult | null>(null)
  const [placeError, setPlaceError] = useState<string | null>(null)
  const replace = useReplaceItem(ws)
  const reload = useItemReload(ws, item, replace.reset)

  const submit = form.handleSubmit((values) => {
    const problem = removalDateError(removedAt, item)
    setDateError(problem)
    const missingPlace = elsewhere && target == null
    setPlaceError(missingPlace ? 'Chọn chỗ đặt món mới' : null)
    if (problem || missingPlace) return
    const placeId = elsewhere ? target?.id : undefined
    replace.mutate(
      { item, removedAt, replacement: { ...itemPayload(values, defs, null), placeId } },
      {
        onSuccess: ({ replacement }) => {
          toast.add({ title: `Đã thay bằng ${replacement.name}`, type: 'success' })
          onDone()
          void navigate(`/w/${ws}/items/${replacement.id}`)
        },
      },
    )
  })

  return (
    <DialogForm
      onSubmit={submit}
      onCancel={onDone}
      submitLabel="Thay"
      pending={replace.isPending}
      disabled={!loaded.ready}
      {...writeFailure(replace.error, reload)}
    >
      <ItemFields ws={ws} form={form} defs={defs} />
      {item.ownerName && <p className="text-sm text-muted-foreground">Món mới cũng là của {item.ownerName}.</p>}
      <TextField
        label="Ngày gỡ món cũ"
        type="date"
        value={removedAt}
        onChange={(event) => setRemovedAt(event.target.value)}
        error={dateError ?? undefined}
      />
      <SwitchField label="Đặt món mới ở chỗ khác" checked={elsewhere} onChange={setElsewhere}>
        Đặt món mới ở chỗ khác (mặc định ở {item.placeName})
      </SwitchField>
      {elsewhere && (
        <PlaceField
          ws={ws}
          label="Chỗ đặt món mới"
          searchLabel="Tìm địa điểm"
          required
          exclude={[item.placeId]}
          error={placeError ?? undefined}
          value={target}
          onChange={(place) => {
            setTarget(place)
            setPlaceError(null)
          }}
        />
      )}
    </DialogForm>
  )
}
