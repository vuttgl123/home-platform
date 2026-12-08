import type { FieldValues, Path, PathValue, UseFormReturn } from 'react-hook-form'

import { groupDigits, parseMoneyText } from '@/lib/money'

import { TextField } from './TextField'

/**
 * Ô nhập số tiền (đồng). Gõ tự do; rời ô thì số đọc được viết lại theo nhóm ba (`1.250.000`), số không đọc được giữ
 * nguyên để người dùng thấy mình đã gõ gì. Giá trị trong form là chữ; nơi gửi đọc bằng `parseMoneyText`.
 */
export function MoneyField<T extends FieldValues>({
  form,
  name,
  label,
  description,
}: {
  form: UseFormReturn<T>
  name: Path<T>
  label: string
  description?: string
}) {
  const field = form.register(name, {
    onBlur: () => {
      const digits = parseMoneyText(form.getValues(name))
      if (digits) form.setValue(name, groupDigits(digits) as PathValue<T, Path<T>>)
    },
  })
  return (
    <TextField
      label={`${label} (₫)`}
      inputMode="numeric"
      autoComplete="off"
      description={description}
      error={form.getFieldState(name, form.formState).error?.message}
      {...field}
    />
  )
}
