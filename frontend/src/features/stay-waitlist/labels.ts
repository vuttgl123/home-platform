import { formatDate } from '@/lib/format'

import type { Availability, WaitingChange, WaitingCriteria, WaitingNeed, WaitingOffer } from './api'

export const statuses: Record<WaitingNeed['status'], string> = {
  INCOMPLETE: 'Cần bổ sung', WAITING: 'Đang chờ', OFFERED: 'Đang chờ phản hồi', PLACED: 'Đã xếp chỗ', CANCELLED: 'Đã hủy', NO_NEED: 'Hết nhu cầu',
}
export const channels: Record<NonNullable<WaitingCriteria['channel']>, string> = { PHONE: 'Điện thoại', MESSAGE: 'Tin nhắn', IN_PERSON: 'Trực tiếp' }
export const outcomes: Record<WaitingOffer['outcome'], string> = {
  OPEN: 'Chờ phản hồi', ACCEPTED: 'Đã đồng ý · Chờ xếp', DECLINED: 'Đã từ chối', EXPIRED: 'Hết hạn phản hồi',
  WITHDRAWN: 'Đã thu hồi', UNAVAILABLE: 'Suất không còn phù hợp', BOOKED: 'Đã xếp chỗ',
}
export const actions: Record<WaitingChange['action'], string> = {
  EDIT: 'Sửa nhu cầu', CONTACT: 'Ghi liên hệ', HAND_OFF: 'Đề nghị giao ca', TAKE_OVER: 'Tiếp nhận giao ca', OFFER: 'Ghi đề nghị',
  ACCEPT: 'Ghi người ở đồng ý', DECLINE: 'Ghi từ chối phương án', EXPIRE: 'Ghi hết hạn phản hồi', WITHDRAW: 'Thu hồi đề nghị',
  BOOK: 'Xác nhận xếp lượt', CANCEL: 'Hủy nhu cầu', NO_NEED: 'Xác nhận hết nhu cầu', REOPEN: 'Mở lại nhu cầu',
}
export const availability: Record<Availability, string> = {
  READY: 'Có thể đề nghị', FULL: 'Thiếu suất trong kỳ ở', SUSPENDED: 'Đang tạm ngưng', CHECK_REOPENING: 'Chờ xác nhận mở lại',
  NEEDS_PREP: 'Còn điều kiện bàn giao', CHECK_CAPACITY: 'Cần kiểm tra sức chứa', INCOMPATIBLE: 'Chưa đủ hoặc chưa phù hợp điều kiện',
  PAST_START: 'Cần xác nhận lại ngày nhận', OTHER_OFFER: 'Đã có đề nghị cho suất còn lại', REPEAT_OFFER: 'Cần căn cứ để đề nghị lại',
}
export const eventLabels: Record<string, string> = { ...actions, RECEIVE: 'Tiếp nhận nhu cầu', MORE_CONTACT: 'Bổ sung lần liên hệ',
  LATE_REPLY: 'Phản hồi cho đề nghị đã hết hiệu lực', BOOK_UNAVAILABLE: 'Cần phương án khác' }

export function dates(criteria: WaitingCriteria) {
  const from = criteria.startsOn ? formatDate(criteria.startsOn) : 'Chưa rõ ngày nhận'
  const to = criteria.endsOn ? formatDate(criteria.endsOn) : 'Chưa rõ ngày cuối'
  return `${from} – ${to}`
}

export function statusLabel(need: WaitingNeed, offer: WaitingOffer | null | undefined, now: number) {
  if (need.status === 'OFFERED' && offer?.outcome === 'ACCEPTED') return outcomes.ACCEPTED
  if (need.status === 'OFFERED' && offer && Date.parse(offer.deadlineAt) <= now) return 'Quá hạn phản hồi'
  return statuses[need.status]
}
import { useEffect, useState } from 'react'


export function useWaitingClock() {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30_000)
    return () => window.clearInterval(timer)
  }, [])
  return now
}
