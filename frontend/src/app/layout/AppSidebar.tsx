import {
  ActivityIcon,
  BedDoubleIcon,
  Building2Icon,
  ChevronRightIcon,
  FileUpIcon,
  LayoutDashboardIcon,
  ListChecksIcon,
  PackageIcon,
  Settings2Icon,
  TagsIcon,
  Trash2Icon,
  UsersIcon,
  type LucideIcon,
} from 'lucide-react'
import { cn } from 'cn'
import { useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router'

import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
  useSidebar,
} from '@/components/ui/sidebar'
import { PlaceTree } from '@/features/places'
import { useTodoSummary } from '@/features/todos'
import type { Workspace } from '@/features/workspaces'

import { UserMenu } from './UserMenu'
import { WorkspaceSwitcher } from './WorkspaceSwitcher'

type Destination = { path: string; label: string; icon: LucideIcon }

/** Việc hằng ngày. `path` rỗng là trang chủ của không gian: chỉ sáng khi đang ở đúng trang đó. */
const DAILY: Destination[] = [
  { path: '', label: 'Tổng quan', icon: LayoutDashboardIcon },
  { path: 'todos', label: 'Việc cần làm', icon: ListChecksIcon },
  { path: 'places', label: 'Địa điểm', icon: Building2Icon },
  { path: 'people', label: 'Người', icon: UsersIcon },
  { path: 'items', label: 'Đồ đạc', icon: PackageIcon },
  { path: 'vacancies', label: 'Chỗ trống', icon: BedDoubleIcon },
]

/** Việc thỉnh thoảng mới làm, gập lại để nhường chỗ cho cây địa điểm. */
const SETTINGS: Destination[] = [
  { path: 'catalog', label: 'Danh mục', icon: TagsIcon },
  { path: 'import', label: 'Nhập từ Excel', icon: FileUpIcon },
  { path: 'activity', label: 'Hoạt động', icon: ActivityIcon },
  { path: 'trash', label: 'Thùng rác', icon: Trash2Icon },
]

const SETTINGS_KEY = 'hp.nav.settings'

/** Thanh bên của một không gian: việc hằng ngày, cây địa điểm, rồi phần thiết lập và người dùng. */
export function AppSidebar({ workspaces, current }: { workspaces: Workspace[]; current: Workspace }) {
  const { pathname } = useLocation()
  const base = `/w/${current.id}`
  // Số việc cần làm; registry cũ chưa có việc cần làm (`null`) thì ẩn cả mục đó.
  const todos = useTodoSummary(current.id).data
  useCloseOnNavigate(pathname)

  const isActive = (path: string) => {
    const target = path === '' ? base : `${base}/${path}`
    return pathname === target || pathname === `${target}/` || (path !== '' && pathname.startsWith(`${target}/`))
  }
  const row = ({ path, label, icon: Icon }: Destination) => (
    <SidebarMenuItem key={path}>
      {/* NavLink đặt aria-current="page" cho công cụ đọc màn hình; isActive tô dòng (data-active). */}
      <SidebarMenuButton isActive={isActive(path)} render={<NavLink to={path === '' ? base : `${base}/${path}`} end={path === ''} />}>
        <Icon aria-hidden="true" />
        <span>{label}</span>
      </SidebarMenuButton>
      {path === 'todos' && todos != null && todos.total > 0 && (
        <SidebarMenuBadge aria-label={`${todos.total} việc`}>{todos.total}</SidebarMenuBadge>
      )}
    </SidebarMenuItem>
  )

  return (
    // Thanh bên luôn tối: lớp `dark` đổi mọi token bên trong nó sang bộ tối.
    <Sidebar className="dark">
      <SidebarHeader>
        <WorkspaceSwitcher workspaces={workspaces} current={current} />
      </SidebarHeader>
      <SidebarContent className="gap-0">
        <SidebarGroup>
          <SidebarMenu>{DAILY.filter(({ path }) => path !== 'todos' || todos !== null).map(row)}</SidebarMenu>
        </SidebarGroup>
        <SidebarSeparator />
        {/* Cây dài thì cuộn trong vùng của nó; điều hướng chính và người dùng luôn thấy. */}
        <SidebarGroup className="min-h-48 flex-1">
          <SidebarGroupLabel>Cây địa điểm</SidebarGroupLabel>
          <ScrollArea className="min-h-0 flex-1">
            {/* `key`: đổi không gian thì cây bắt đầu lại, không giữ các nhánh đã mở của không gian cũ. */}
            <PlaceTree key={current.id} workspaceId={current.id} />
          </ScrollArea>
        </SidebarGroup>
        <SidebarSeparator />
        <SettingsGroup here={SETTINGS.some(({ path }) => isActive(path))}>{SETTINGS.map(row)}</SettingsGroup>
      </SidebarContent>
      <SidebarSeparator />
      <SidebarFooter>
        <UserMenu />
      </SidebarFooter>
    </Sidebar>
  )
}

/**
 * Nhóm gập được. Mở hay gập theo lần bấm gần nhất (nhớ trong máy); đang ở một trang của nhóm (`here`)
 * thì tự mở, rời đi thì trở lại như đã nhớ.
 */
function SettingsGroup({ here, children }: { here: boolean; children: React.ReactNode }) {
  const [open, setOpen] = useState(() => here || remembered())
  const [wasHere, setWasHere] = useState(here)
  if (here !== wasHere) {
    setWasHere(here)
    setOpen(here || remembered())
  }

  function toggle() {
    localStorage.setItem(SETTINGS_KEY, open ? 'closed' : 'open')
    setOpen(!open)
  }

  return (
    <SidebarGroup>
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton aria-expanded={open} onClick={toggle}>
            <Settings2Icon aria-hidden="true" />
            <span>Thiết lập</span>
            <ChevronRightIcon className={cn('ml-auto transition-transform motion-reduce:transition-none', open && 'rotate-90')} aria-hidden="true" />
          </SidebarMenuButton>
        </SidebarMenuItem>
        {open && children}
      </SidebarMenu>
    </SidebarGroup>
  )
}

function remembered(): boolean {
  return localStorage.getItem(SETTINGS_KEY) === 'open'
}

/** Trên điện thoại thanh bên che cả trang: chọn xong một trang thì đóng nó lại. */
function useCloseOnNavigate(pathname: string) {
  const { setOpenMobile } = useSidebar()
  useEffect(() => setOpenMobile(false), [pathname, setOpenMobile])
}
