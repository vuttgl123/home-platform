import type { FormEvent } from 'react'

import { formatDate } from '@/lib/format'

import type { ChangeReport, ChangeSuspension, CreateReport, Report, Suspension } from './api'

export const channelLabels: Record<CreateReport['channel'], string> = { PHONE: 'Điện thoại', MESSAGE: 'Tin nhắn', IN_PERSON: 'Trực tiếp' }
export const reportLabels: Record<Report['status'], string> = {
  RECEIVED: 'Đã tiếp nhận', VERIFYING: 'Đang xác minh', IN_PROGRESS: 'Đang xử lý', AWAITING_REPLY: 'Chờ phản hồi người báo', CLOSED: 'Đã kết thúc',
}
export const severityLabels: Record<Report['severity'], string> = {
  UNASSESSED: 'Chưa phân loại', ROUTINE: 'Thông thường', HANDOVER: 'Ảnh hưởng bàn giao', URGENT: 'Cần xử lý ngay',
}
export const reportActions: Record<ChangeReport['action'], string> = {
  VERIFY: 'Ghi xác minh', NOTE: 'Ghi tiến độ hoặc lần liên hệ', OFFER: 'Giao người tiếp nhận', TAKE_OVER: 'Nhận đầu mối tạm thời', ACCEPT: 'Tiếp nhận phản ánh',
  CREATE_WORK: 'Giao việc xử lý', LINK_WORK: 'Liên kết việc đang mở', READY_TO_REPLY: 'Xác nhận kết quả xử lý', CLOSE: 'Ghi kết quả phản hồi và kết thúc',
  REOPEN: 'Mở lại phản ánh',
}
export const suspensionActions: Record<ChangeSuspension['action'], string> = {
  CONFIRM: 'Xác nhận tạm ngưng', RESCHEDULE: 'Đổi mốc xem lại hoặc gia hạn', RELEASE: 'Xác nhận mở lại', CANCEL: 'Hủy chặn',
}

export function suspensionLabel(row: Suspension, today: string) {
  if (row.state === 'RELEASED') return 'Đã mở lại'
  if (row.state === 'CANCELLED') return 'Đã hủy'
  if (row.state === 'TEMPORARY') return 'Tạm chặn chờ xác minh'
  if (row.startsOn > today) return 'Đã lên lịch tạm ngưng'
  if (row.expectedThrough && today > row.expectedThrough) return 'Chờ xác nhận mở lại'
  return 'Đang tạm ngưng'
}

export function rangeLabel(from: string, through?: string | null) {
  return through ? `${formatDate(from)} – ${formatDate(through)}` : `Từ ${formatDate(from)} · Chờ mốc mở lại`
}

export const options = (labels: Record<string, string>) => Object.entries(labels).map(([value, label]) => ({ value, label }))

const businessTime = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh', dateStyle: 'short', timeStyle: 'short' })
export const localInputTime = (value: Date | string = new Date()) => businessTime.format(new Date(value)).replace(' ', 'T')

export function formData(event: FormEvent<HTMLFormElement>) {
  event.preventDefault()
  if (!event.currentTarget.reportValidity()) return null
  const values = new FormData(event.currentTarget)
  const text = (name: string) => String(values.get(name) ?? '').trim()
  const instant = (name: string) => text(name) ? new Date(`${text(name)}+07:00`).toISOString() : undefined
  return { text, instant }
}
