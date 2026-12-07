import { Checkbox } from '@/components/ui/checkbox'

/** Ô đánh dấu có chữ bên cạnh, cho một lựa chọn có hay không của form; bấm vào chữ cũng đổi. */
export function CheckField({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <label className="flex min-h-(--control-height-sm) w-fit cursor-pointer items-center gap-2 text-sm">
      <Checkbox aria-label={label} checked={checked} onCheckedChange={(next) => onChange(next === true)} />
      {label}
    </label>
  )
}
