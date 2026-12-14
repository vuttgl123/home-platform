import {
  CalendarClockIcon,
  CalendarIcon,
  CalendarSearchIcon,
  ClipboardListIcon,
  FileTextIcon,
  LogInIcon,
  LogOutIcon,
  PaintRollerIcon,
  ShieldCheckIcon,
  WrenchIcon,
  type LucideIcon,
} from 'lucide-react'

import type { Tone } from '@/components/data/tones'
import { HANDOVERS_ANCHOR } from '@/features/stays'
import { daysBetween } from '@/lib/dates'
import { formatDate } from '@/lib/format'

import type { Todo, TodoKind } from './types'

/** Thứ tự như backend sắp khi hai việc cùng ngày. */
export const TODO_KINDS: TodoKind[] = [
  'BROKEN',
  'WARRANTY',
  'SERVICE',
  'ARRIVAL',
  'MOVE_OUT',
  'STAY_REVIEW',
  'DOCUMENT',
  'HANDOVER_ISSUE',
  'PLACE_PREP',
  'CUSTOM_DATE',
]

export const TODO_KIND_LABEL: Record<TodoKind, string> = {
  BROKEN: 'Hỏng',
  WARRANTY: 'Bảo hành',
  SERVICE: 'Bảo trì',
  ARRIVAL: 'Sắp nhận chỗ',
  MOVE_OUT: 'Trả chỗ',
  STAY_REVIEW: 'Xem lại lượt',
  DOCUMENT: 'Giấy tờ hết hạn',
  HANDOVER_ISSUE: 'Chênh lệch bàn giao',
  PLACE_PREP: 'Chuẩn bị chỗ',
  CUSTOM_DATE: 'Hạn khác',
}

export const TODO_KIND_ICON: Record<TodoKind, LucideIcon> = {
  BROKEN: WrenchIcon,
  WARRANTY: ShieldCheckIcon,
  SERVICE: CalendarClockIcon,
  ARRIVAL: LogInIcon,
  MOVE_OUT: LogOutIcon,
  STAY_REVIEW: CalendarSearchIcon,
  DOCUMENT: FileTextIcon,
  HANDOVER_ISSUE: ClipboardListIcon,
  PLACE_PREP: PaintRollerIcon,
  CUSTOM_DATE: CalendarIcon,
}

/** Việc trong 7 ngày tới cần để ý ngay; xa hơn thì chỉ cần biết. */
const SOON_DAYS = 7

/** Nhãn hạn của một việc so với `today` (`YYYY-MM-DD`): quá hạn đỏ, trong tuần vàng, xa hơn xám. */
export function dueLabel(todo: Pick<Todo, 'kind' | 'dueOn'>, today: string): { text: string; tone: Tone } {
  if (todo.kind === 'BROKEN') return { text: `hỏng từ ${formatDate(todo.dueOn).slice(0, 5)}`, tone: 'danger' }
  const days = daysBetween(today, todo.dueOn)
  if (days < 0) return { text: `quá hạn ${-days} ngày`, tone: 'danger' }
  if (days === 0) return { text: 'hôm nay', tone: 'warning' }
  return { text: `còn ${days} ngày`, tone: days <= SOON_DAYS ? 'warning' : 'neutral' }
}

const SUBJECT_PATH: Record<string, string> = { ITEM: 'items', PERSON: 'people', PLACE: 'places', STAY: 'stays' }

/**
 * Trang mở từ một việc: việc bảo trì mở thẳng tab Bảo trì của món; việc của lượt mở trang lượt, chênh
 * lệch bàn giao thì ở phần biên bản (spec Đợt 13, H13).
 */
export function todoHref(ws: string, todo: Pick<Todo, 'kind' | 'subjectType' | 'subjectId'>): string {
  const base = `/w/${ws}/${SUBJECT_PATH[todo.subjectType] ?? 'items'}/${todo.subjectId}`
  if (todo.kind === 'SERVICE') return `${base}?tab=maintenance`
  return todo.kind === 'HANDOVER_ISSUE' ? `${base}#${HANDOVERS_ANCHOR}` : base
}

/** Loại việc mà bối cảnh đã là một câu đủ nghĩa (nhãn, giấy tờ, mục chênh lệch, việc cần chuẩn bị). */
const PLAIN_CONTEXT: TodoKind[] = ['CUSTOM_DATE', 'DOCUMENT', 'HANDOVER_ISSUE', 'PLACE_PREP']

/** Chữ phụ dưới tên: chỗ của món, của người hay của lượt; hoặc chính bối cảnh backend đã ghi. */
export function todoContext(todo: Pick<Todo, 'kind' | 'context'>): string | null {
  if (!todo.context) return null
  if (PLAIN_CONTEXT.includes(todo.kind)) return todo.context
  if (todo.kind === 'ARRIVAL') return `Đến ${todo.context}`
  if (todo.kind === 'MOVE_OUT') return `Chuyển khỏi ${todo.context}`
  return `Ở ${todo.context}`
}
