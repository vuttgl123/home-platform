import { daysBetween } from '@/lib/dates'
import { formatDate } from '@/lib/format'

import type { VacancyFilter } from './types'

/** Khoảng tìm chỗ dài nhất, như backend (spec Đợt 13, H14). */
export const MAX_RANGE_DAYS = 366

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

/** Ngày `YYYY-MM-DD` trên URL; giá trị lạ là `null`, như không lọc. */
export function dateParam(value: string | null): string | null {
  if (value == null || !ISO_DATE.test(value)) return null
  const date = new Date(value)
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value ? value : null
}

/** Khoảng thật sự tìm: trống từ là hôm nay, trống đến là bằng từ (như backend). */
export function vacancyRange(filter: Pick<VacancyFilter, 'from' | 'to'>, today: string): { first: string; last: string } {
  const first = filter.from ?? today
  return { first, last: filter.to ?? first }
}

/** Lỗi của khoảng ngày, hay `null` khi tìm được; khoảng lỗi thì không hỏi backend. */
export function rangeProblem(filter: Pick<VacancyFilter, 'from' | 'to'>, today: string): string | null {
  const { first, last } = vacancyRange(filter, today)
  if (last < first) return `Đến ngày không được trước ${formatDate(first)}.`
  if (daysBetween(first, last) >= MAX_RANGE_DAYS) return `Khoảng tìm dài nhất ${MAX_RANGE_DAYS} ngày.`
  return null
}
