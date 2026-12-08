import { useId } from 'react'
import { Controller, useWatch, type UseFormReturn } from 'react-hook-form'

import { MoneyField } from '@/components/form/MoneyField'
import { SelectField } from '@/components/form/SelectField'
import { TextareaField } from '@/components/form/TextareaField'
import { TextField } from '@/components/form/TextField'
import { FieldGroup } from '@/components/ui/field'
import { AttributeFields, useItemCategories, type FieldDef } from '@/features/catalog'

import { ITEM_STATUS_LABEL } from '../labels'
import type { ItemDetail } from '../types'
import type { ItemFormValues } from './itemForm'

const UNITS = ['cái', 'chiếc', 'bộ', 'đôi', 'thùng']
const STATUS_OPTIONS = (['IN_USE', 'BROKEN', 'STORED'] as const).map((status) => ({ value: status, label: ITEM_STATUS_LABEL[status] }))

/**
 * Các ô của một món đồ, dùng chung cho form thêm, sửa và thay.
 * @param keep món đang sửa: nhóm đã lưu trữ của nó vẫn hiện trong danh sách chọn
 */
export function ItemFields({
  ws,
  form,
  defs,
  keep,
}: {
  ws: string
  form: UseFormReturn<ItemFormValues>
  defs: FieldDef[]
  keep?: ItemDetail | null
}) {
  const categories = (useItemCategories(ws).data ?? [])
    .filter((category) => category.status === 'ACTIVE' || category.id === keep?.categoryId)
    .map((category) => ({ value: category.id, label: category.status === 'ARCHIVED' ? `${category.name} (đã lưu trữ)` : category.name }))
  const { errors } = form.formState
  const unitList = useId()
  const [quantity, unit] = useWatch({ control: form.control, name: ['quantity', 'unit'] })

  return (
    <FieldGroup className="gap-4">
      <TextField label="Tên" required autoComplete="off" error={errors.name?.message} {...form.register('name')} />
      {/* Có điều khiển: danh sách nhóm thường tải xong sau khi form dựng; ô không điều khiển
          sẽ rơi về "Không nhóm" và gửi đi giá trị đó. */}
      <Controller
        name="categoryId"
        control={form.control}
        render={({ field }) => <SelectField label="Nhóm" options={[{ value: '', label: 'Không nhóm' }, ...categories]} {...field} />}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Số lượng" inputMode="numeric" error={errors.quantity?.message} {...form.register('quantity')} />
        <TextField label="Đơn vị" list={unitList} autoComplete="off" error={errors.unit?.message} {...form.register('unit')} />
      </div>
      <datalist id={unitList}>
        {UNITS.map((unit) => (
          <option key={unit} value={unit} />
        ))}
      </datalist>
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField label="Trạng thái" options={STATUS_OPTIONS} {...form.register('status')} />
        <TextField label="Ngày đặt" type="date" error={errors.placedAt?.message} {...form.register('placedAt')} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Hết bảo hành" type="date" error={errors.warrantyUntil?.message} {...form.register('warrantyUntil')} />
        <TextField
          label="Bảo trì mỗi (tháng)"
          inputMode="numeric"
          error={errors.serviceEveryMonths?.message}
          {...form.register('serviceEveryMonths')}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <MoneyField
          form={form}
          name="purchasePrice"
          label="Giá mua"
          description={Number(quantity) > 1 ? `Tiền của cả ${quantity.trim()} ${unit.trim() || 'cái'}` : undefined}
        />
        <TextField label="Ngày mua" type="date" error={errors.purchasedOn?.message} {...form.register('purchasedOn')} />
      </div>
      <TextField label="Nơi mua" autoComplete="off" error={errors.purchasedFrom?.message} {...form.register('purchasedFrom')} />
      <TextareaField label="Mô tả" rows={2} error={errors.description?.message} {...form.register('description')} />
      <AttributeFields defs={defs} control={form.control} stored={keep?.attributes} />
    </FieldGroup>
  )
}
