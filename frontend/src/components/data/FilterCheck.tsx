import { Checkbox } from '@/components/ui/checkbox'

import { filterControl } from './filterControl'

/** Điều kiện bật hay tắt của `FilterBar`, cùng dáng với `FilterSelect`. */
export function FilterCheck({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <label className={filterControl(checked, 'cursor-pointer gap-2 px-3 font-medium hover:bg-muted/50')}>
      <Checkbox aria-label={label} checked={checked} onCheckedChange={(next) => onChange(next === true)} />
      {label}
    </label>
  )
}
