import { formatDate } from '@/lib/format'

import type { StayEventKind } from './types'

/** Thao tác trong nhật ký lượt (spec Đợt 13, H8, H11). */
export const EVENT_LABEL: Record<StayEventKind, string> = {
  PLANNED: 'Xếp chỗ',
  RESCHEDULED: 'Dời lịch',
  CONTACT: 'Ghi liên hệ',
  CHECKED_IN: 'Nhận chỗ',
  EXTENDED: 'Đổi ngày cuối',
  RETURN_REPORTED: 'Báo đã dọn',
  CHECKED_OUT: 'Trả chỗ',
  CANCELLED: 'Hủy lượt',
  REINSTATED: 'Khôi phục lượt',
  MOVE_PLANNED: 'Chuyển chỗ',
  CORRECTED: 'Đính chính ngày',
  HANDOVER_CORRECTED: 'Đính chính biên bản',
}

/**
 * Một khoảng ngày để đọc: "15/12/2026 – 20/12/2026", "từ 15/12/2026" khi chưa có ngày cuối, "tới
 * 20/12/2026" khi chỉ có ngày cuối; không có ngày nào thì `null`.
 */
export function formatRange(start: string | null | undefined, end: string | null | undefined): string | null {
  if (start && end) return `${formatDate(start)} – ${formatDate(end)}`
  if (start) return `từ ${formatDate(start)}`
  if (end) return `tới ${formatDate(end)}`
  return null
}
