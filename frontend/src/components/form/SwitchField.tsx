import { cn } from 'cn'
import type { ReactNode } from 'react'

import { Switch } from '@/components/ui/switch'

/**
 * Công tắc có chữ bên cạnh; bấm vào chữ cũng đổi.
 * @param label tên của công tắc, cũng là chữ bên cạnh khi không có `children`
 */
export function SwitchField({
  label,
  checked,
  onChange,
  disabled,
  children,
  className,
}: {
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
  disabled?: boolean
  children?: ReactNode
  className?: string
}) {
  return (
    <label className={cn('flex min-h-(--control-height-sm) w-fit cursor-pointer items-center gap-2 text-sm', className)}>
      <Switch aria-label={label} checked={checked} disabled={disabled} onCheckedChange={onChange} />
      {children ?? label}
    </label>
  )
}
