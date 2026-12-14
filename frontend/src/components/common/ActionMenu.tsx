import { MoreHorizontalIcon, type LucideIcon } from 'lucide-react'
import { Fragment } from 'react'
import { Link } from 'react-router'

import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'

import { WithTooltip } from './WithTooltip'

/** Một dòng của menu: làm một việc (`onSelect`), hoặc mở một trang ở thẻ mới (`newTab`). */
export type MenuAction = { label: string; icon: LucideIcon; destructive?: boolean; disabled?: boolean } & (
  | { onSelect: () => void; newTab?: undefined }
  | { newTab: string; onSelect?: undefined }
)

const TRIGGER = {
  page: { variant: 'outline', size: 'icon' },
  row: { variant: 'ghost', size: 'icon-sm' },
  overlay: { variant: 'secondary', size: 'icon-sm', className: 'bg-background/85 shadow-sm' },
} as const

/**
 * Nút `⋯` mở các thao tác ít dùng hơn. Các nhóm ngăn nhau bằng một vạch; việc xoá nằm ở nhóm cuối.
 *
 * @param label tên của nút; trong danh sách phải nói rõ của dòng nào ("Thao tác với Lan")
 * @param groups dòng `false` bị bỏ qua, để viết `condition && {...}`
 * @param variant `page` ở đầu trang (có viền), `row` (mặc định) ở cuối một dòng, `overlay` nằm trên ảnh
 */
export function ActionMenu({
  label,
  groups,
  variant = 'row',
}: {
  label: string
  groups: (MenuAction | false)[][]
  variant?: keyof typeof TRIGGER
}) {
  const shown = groups.map((group) => group.filter((action) => action !== false)).filter((group) => group.length > 0)
  return (
    <DropdownMenu>
      <WithTooltip label={label}>
        <DropdownMenuTrigger render={<Button {...TRIGGER[variant]} aria-label={label} />}>
          <MoreHorizontalIcon aria-hidden="true" />
        </DropdownMenuTrigger>
      </WithTooltip>
      <DropdownMenuContent align="end" className="min-w-48" aria-label={label}>
        {shown.map((group, index) => (
          <Fragment key={group[0].label}>
            {index > 0 && <DropdownMenuSeparator />}
            <DropdownMenuGroup>{group.map(({ label: name, icon: Icon, destructive, disabled, onSelect, newTab }) => (
              <DropdownMenuItem
                key={name}
                variant={destructive ? 'destructive' : 'default'}
                disabled={disabled}
                onClick={onSelect}
                render={newTab ? <Link to={newTab} target="_blank" rel="noopener" /> : undefined}
              >
                <Icon aria-hidden="true" />
                <span className="min-w-0 wrap-anywhere">{name}</span>
              </DropdownMenuItem>
            ))}</DropdownMenuGroup>
          </Fragment>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
