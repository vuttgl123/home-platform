import { LaptopIcon, MoonIcon, SunIcon, SunMoonIcon } from 'lucide-react'

import { WithTooltip } from '@/components/common/WithTooltip'
import { Button } from '@/components/ui/button'
// oxlint-disable-next-line no-restricted-imports -- menu chọn một trong nhiều, không phải menu thao tác.
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

import { useThemeMode, type ThemeMode } from '../theme'

const CHOICES: { mode: ThemeMode; label: string; icon: typeof SunIcon }[] = [
  { mode: 'light', label: 'Sáng', icon: SunIcon },
  { mode: 'dark', label: 'Tối', icon: MoonIcon },
  { mode: 'system', label: 'Theo máy', icon: LaptopIcon },
]

/** Nút "Giao diện": chọn Sáng, Tối hay Theo máy. */
export function ThemeMenu() {
  const [mode, setMode] = useThemeMode()
  return (
    <DropdownMenu>
      <WithTooltip label="Giao diện">
        <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label="Giao diện" />}>
          <SunMoonIcon aria-hidden="true" />
        </DropdownMenuTrigger>
      </WithTooltip>
      {/* Mở từ thanh bên tối: menu cũng mang bộ màu tối (`dark`), dù nằm ngoài thanh bên. */}
      <DropdownMenuContent align="end" side="top" className="dark min-w-40">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Giao diện</DropdownMenuLabel>
          <DropdownMenuRadioGroup value={mode} onValueChange={(value) => setMode(value as ThemeMode)}>
            {CHOICES.map(({ mode: choice, label, icon: Icon }) => (
              <DropdownMenuRadioItem key={choice} value={choice}>
                <Icon aria-hidden="true" />
                {label}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
