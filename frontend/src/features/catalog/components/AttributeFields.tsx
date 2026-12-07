import { Controller, type Control, type FieldValues } from 'react-hook-form'

import { SelectField } from '@/components/form/SelectField'
import { SwitchField } from '@/components/form/SwitchField'
import { TextField } from '@/components/form/TextField'
import { Field, FieldError } from '@/components/ui/field'

import { attributeDefaults } from '../attributes'
import type { FieldDef } from '../types'

/**
 * Các ô nhập của mục tuỳ biến, đặt trong một form của React Hook Form dưới khoá `attributes`.
 * Chỉ mục đang dùng, theo thứ tự hiển thị.
 *
 * @param stored giá trị đã lưu của bản ghi, làm giá trị ban đầu của các ô. Cần vì danh sách mục
 *   thường tải xong sau khi form đã dựng.
 */
export function AttributeFields<T extends FieldValues>({
  defs,
  control,
  stored = null,
}: {
  defs: FieldDef[]
  control: Control<T>
  stored?: Record<string, unknown> | null
}) {
  const defaults = attributeDefaults(defs, stored)
  const shown = defs.filter((def) => def.status === 'ACTIVE').sort((a, b) => a.sortOrder - b.sortOrder)
  return (
    <>
      {shown.map((def) => (
        <AttributeField
          key={def.id}
          def={def}
          defaultValue={defaults[def.fieldKey]}
          control={control as unknown as Control<FieldValues>}
        />
      ))}
    </>
  )
}

function AttributeField({
  def,
  defaultValue,
  control,
}: {
  def: FieldDef
  defaultValue: string | boolean | undefined
  control: Control<FieldValues>
}) {
  return (
    <Controller
      name={`attributes.${def.fieldKey}`}
      control={control}
      defaultValue={defaultValue}
      render={({ field, fieldState }) => {
        const error = fieldState.error?.message
        if (def.dataType === 'BOOLEAN') {
          return (
            <Field data-invalid={error ? true : undefined}>
              <SwitchField label={def.label} checked={field.value === true} onChange={field.onChange} />
              {error && <FieldError>{error}</FieldError>}
            </Field>
          )
        }
        const common = { ...field, value: (field.value as string | undefined) ?? '', label: def.label, required: def.required, error }
        if (def.dataType === 'SELECT') {
          return (
            <SelectField
              {...common}
              options={[{ value: '', label: '—' }, ...(def.options ?? []).map((option) => ({ value: option, label: option }))]}
            />
          )
        }
        if (def.dataType === 'DATE') return <TextField {...common} type="date" />
        if (def.dataType === 'NUMBER') return <TextField {...common} inputMode="decimal" placeholder="Ví dụ: 25 hoặc 25.5" />
        return <TextField {...common} />
      }}
    />
  )
}
