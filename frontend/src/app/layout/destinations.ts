import {
  ActivityIcon,
  BedDoubleIcon,
  Building2Icon,
  CalendarDaysIcon,
  CalendarPlusIcon,
  FileUpIcon,
  LayoutDashboardIcon,
  ListChecksIcon,
  MessageSquareIcon,
  PackageIcon,
  ScanLineIcon,
  TagsIcon,
  Trash2Icon,
  UsersIcon,
  WalletIcon,
} from 'lucide-react'

import type { Destination } from '@/features/search'
import { useTodoSummary } from '@/features/todos'

/** Việc hằng ngày. `path` rỗng là trang chủ của không gian. */
const DAILY: Destination[] = [
  { path: '', label: 'Tổng quan', icon: LayoutDashboardIcon },
  { path: 'work', label: 'Việc cần làm', icon: ListChecksIcon },
  { path: 'places', label: 'Địa điểm', icon: Building2Icon },
  { path: 'people', label: 'Người', icon: UsersIcon },
  { path: 'items', label: 'Đồ đạc', icon: PackageIcon },
  { path: 'costs', label: 'Chi phí', icon: WalletIcon },
  { path: 'vacancies', label: 'Chỗ trống', icon: BedDoubleIcon },
  { path: 'stays/calendar', label: 'Lịch bàn giao', icon: CalendarDaysIcon },
  { path: 'room-operations', label: 'Phản ánh', icon: MessageSquareIcon },
  { path: 'stay-waitlist', label: 'Danh sách chờ', icon: CalendarPlusIcon },
  { path: 'inventories', label: 'Kiểm kê', icon: ScanLineIcon },
]

/** Việc thỉnh thoảng mới làm. */
const SETTINGS: Destination[] = [
  { path: 'catalog', label: 'Danh mục', icon: TagsIcon },
  { path: 'import', label: 'Nhập từ Excel', icon: FileUpIcon },
  { path: 'activity', label: 'Hoạt động', icon: ActivityIcon },
  { path: 'trash', label: 'Thùng rác', icon: Trash2Icon },
]

/**
 * Các trang của một không gian, cho thanh bên và ô tìm nhanh: thêm trang ở đây thì cả hai cùng có.
 * Registry cũ chưa có việc cần làm (`null`) thì bỏ mục đó.
 */
export function useDestinations(ws: string): { daily: Destination[]; settings: Destination[] } {
  const todos = useTodoSummary(ws).data
  return { daily: todos === null ? DAILY.filter(({ path }) => path !== 'work') : DAILY, settings: SETTINGS }
}
