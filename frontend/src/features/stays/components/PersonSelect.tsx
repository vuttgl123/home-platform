import { useId, useState } from 'react'

import { Button } from '@/components/ui/button'
import { FieldDescription, FieldError } from '@/components/ui/field'
import { PersonPicker } from '@/features/people'

import type { PickedPerson } from './handoverLines'

/**
 * Chọn một người đã có (người phụ trách, người xử lý; spec Đợt 13, H2) mà không chiếm chỗ trong form dài:
 * đã chọn thì hiện tên kèm "Đổi" và "Bỏ"; chưa chọn thì một nút mở ô tìm người.
 */
export function PersonSelect({
  ws,
  label,
  value,
  onChange,
  required = false,
  description,
  error,
}: {
  ws: string
  label: string
  value: PickedPerson | null
  onChange: (person: PickedPerson | null) => void
  required?: boolean
  description?: string
  error?: string
}) {
  const labelId = useId()
  const [picking, setPicking] = useState(false)
  return (
    <div role="group" aria-labelledby={labelId} data-invalid={error ? true : undefined} className="flex flex-col gap-2">
      <span id={labelId} className="text-sm font-medium">
        {label}
        {required && <span aria-hidden="true">*</span>}
      </span>
      {picking ? (
        <div className="flex flex-col gap-2">
          <PersonPicker
            ws={ws}
            value={null}
            onChange={(person) => {
              onChange({ id: person.id, fullName: person.fullName })
              setPicking(false)
            }}
          />
          <Button type="button" variant="ghost" size="sm" className="self-start" onClick={() => setPicking(false)}>
            Thôi
          </Button>
        </div>
      ) : value ? (
        <div className="flex items-center justify-between gap-2 rounded-lg border px-3 py-1.5 text-sm">
          <span className="font-medium">{value.fullName}</span>
          <span className="flex gap-1">
            <Button type="button" variant="ghost" size="sm" onClick={() => setPicking(true)}>
              Đổi
            </Button>
            {!required && (
              <Button type="button" variant="ghost" size="sm" onClick={() => onChange(null)}>
                Bỏ
              </Button>
            )}
          </span>
        </div>
      ) : (
        <Button type="button" variant="outline" size="sm" className="self-start" onClick={() => setPicking(true)}>
          Chọn người
        </Button>
      )}
      {description && <FieldDescription>{description}</FieldDescription>}
      {error && <FieldError>{error}</FieldError>}
    </div>
  )
}
