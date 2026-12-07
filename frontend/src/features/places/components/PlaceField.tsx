import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'

import type { PlaceSearchResult } from '../types'
import { PlacePicker } from './PlacePicker'

/**
 * Ô chọn địa điểm trong một form. Nơi đã chọn luôn hiện dưới ô tìm, kể cả khi gõ tìm tiếp.
 * @param hint chữ khi chưa chọn gì
 * @param exclude `id` của những nơi không gợi ý
 * @param onChange nhận `null` khi người dùng bỏ chọn
 */
export function PlaceField({
  ws,
  label,
  searchLabel,
  hint,
  required = false,
  exclude,
  error,
  value,
  onChange,
}: {
  ws: string
  label: string
  searchLabel: string
  hint?: string
  required?: boolean
  exclude?: (string | null)[]
  error?: string
  value: PlaceSearchResult | null
  onChange: (place: PlaceSearchResult | null) => void
}) {
  const path = value?.ancestors.map((ancestor) => ancestor.name).join(' › ')
  return (
    <Field data-invalid={error ? true : undefined}>
      <FieldLabel>
        {label}
        {required && <span aria-hidden="true">*</span>}
      </FieldLabel>
      <PlacePicker
        ws={ws}
        label={searchLabel}
        exclude={exclude}
        autoFocus={required}
        value={value ? { kind: 'place', place: value } : null}
        onChange={(choice) => onChange(choice.kind === 'place' ? choice.place : null)}
      />
      {value ? (
        <div className="flex items-center justify-between gap-2 rounded-md bg-muted px-3 py-1 text-sm">
          <span className="min-w-0 break-words">
            Đã chọn <span className="font-medium">{value.name}</span>
            {path && <span className="text-muted-foreground"> trong {path}</span>}
          </span>
          <Button type="button" variant="ghost" size="sm" onClick={() => onChange(null)}>
            Bỏ chọn
          </Button>
        </div>
      ) : (
        hint && <FieldDescription>{hint}</FieldDescription>
      )}
      {error && <FieldError>{error}</FieldError>}
    </Field>
  )
}
