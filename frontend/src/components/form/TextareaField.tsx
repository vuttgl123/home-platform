import { useId, type ComponentProps, type ReactNode } from 'react'

import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'
import { Textarea } from '@/components/ui/textarea'

/** Một ô chữ nhiều dòng có nhãn và chỗ hiện lỗi; nhận `register(...)` của React Hook Form. */
export function TextareaField({
  label,
  error,
  description,
  required,
  ...textarea
}: ComponentProps<'textarea'> & { label: ReactNode; error?: string; description?: ReactNode }) {
  const id = useId()
  return (
    <Field data-invalid={error ? true : undefined}>
      <FieldLabel htmlFor={id}>
        {label}
        {required && <span aria-hidden="true">*</span>}
      </FieldLabel>
      <Textarea id={id} aria-invalid={error ? true : undefined} aria-required={required} {...textarea} />
      {description && <FieldDescription>{description}</FieldDescription>}
      {error && <FieldError>{error}</FieldError>}
    </Field>
  )
}
