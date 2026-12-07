import { useId, type ComponentProps, type ReactNode } from 'react'

import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'

/**
 * Một ô chọn có nhãn và chỗ hiện lỗi. Nhận `register(...)` hoặc `field` của `Controller`. Danh sách
 * lựa chọn tải sau khi form dựng thì phải dùng `Controller` (xem README, "Sau một lệnh ghi").
 */
export function SelectField({
  label,
  options,
  error,
  description,
  required,
  ...select
}: Omit<ComponentProps<'select'>, 'size' | 'className' | 'children'> & {
  label: ReactNode
  options: { value: string; label: string }[]
  error?: string
  description?: ReactNode
}) {
  const id = useId()
  return (
    <Field data-invalid={error ? true : undefined}>
      <FieldLabel htmlFor={id}>
        {label}
        {required && <span aria-hidden="true">*</span>}
      </FieldLabel>
      <NativeSelect id={id} className="w-full" aria-invalid={error ? true : undefined} aria-required={required} {...select}>
        {options.map((option) => (
          <NativeSelectOption key={option.value} value={option.value}>
            {option.label}
          </NativeSelectOption>
        ))}
      </NativeSelect>
      {description && <FieldDescription>{description}</FieldDescription>}
      {error && <FieldError>{error}</FieldError>}
    </Field>
  )
}
