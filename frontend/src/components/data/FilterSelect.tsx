import { cn } from 'cn'
import { useId } from 'react'

import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'

import { FILTER_FOCUS, filterControl } from './filterControl'

export type Option<V extends string = string> = { value: V; label: string }

/**
 * Ô chọn của `FilterBar`, nhãn nằm ngay trong ô. Đang lọc thì viền mang màu chính.
 * @param any chữ của lựa chọn đầu, nghĩa là không lọc (`null`)
 */
export function FilterSelect<V extends string>({
  label,
  any,
  options,
  value,
  onChange,
  disabled,
}: {
  label: string
  any: string
  options: Option<V>[]
  value: V | null
  onChange: (value: V | null) => void
  disabled?: boolean
}) {
  const id = useId()
  return (
    <div className={filterControl(value != null, cn(FILTER_FOCUS, disabled && 'opacity-60'))}>
      <label htmlFor={id} className="shrink-0 pl-3 text-muted-foreground group-data-[layout=sheet]/filters:w-28">
        {label}
      </label>
      <NativeSelect
        id={id}
        disabled={disabled}
        value={value ?? ''}
        onChange={(event) => onChange((event.target.value || null) as V | null)}
        className="min-w-0 group-data-[layout=sheet]/filters:flex-1 [&>select]:h-full [&>select]:border-0 [&>select]:bg-transparent dark:[&>select]:bg-transparent [&>select]:pl-2 [&>select]:font-medium [&>select]:focus-visible:ring-0 sm:[&>select]:max-w-48"
      >
        <NativeSelectOption value="">{any}</NativeSelectOption>
        {options.map((option) => (
          <NativeSelectOption key={option.value} value={option.value}>
            {option.label}
          </NativeSelectOption>
        ))}
      </NativeSelect>
    </div>
  )
}
