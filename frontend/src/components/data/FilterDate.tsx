import { useId } from 'react'

import { DateInput } from '@/components/form/DateInput'

import { FILTER_FOCUS, filterControl } from './filterControl'

/** Ô ngày của `FilterBar`, nhãn nằm trong ô như `FilterSelect`; xoá ngày là không lọc (`null`). */
export function FilterDate({
  label,
  value,
  onChange,
  min,
  max,
}: {
  label: string
  value: string | null
  onChange: (value: string | null) => void
  min?: string
  max?: string
}) {
  const id = useId()
  return (
    <div className={filterControl(value != null, FILTER_FOCUS)}>
      <label htmlFor={id} className="shrink-0 pl-3 text-muted-foreground group-data-[layout=sheet]/filters:w-28">
        {label}
      </label>
      <DateInput
        id={id}
        pickerLabel={`Chọn ${label} trên lịch`}
        value={value ?? ''}
        min={min}
        max={max}
        onChange={(event) => onChange(event.target.value || null)}
        className="border-0 bg-transparent pl-2 font-medium focus-visible:ring-0 dark:bg-transparent"
      />
    </div>
  )
}
