import { formatDate } from '@/lib/format'

/** Lỗi của lý do bắt buộc (H8: dời lịch, gia hạn, hủy, khôi phục, chuyển chỗ, đính chính). */
export function reasonError(reason: string): string | undefined {
  if (reason.trim() === '') return 'Nhập lý do'
  return reason.trim().length > 500 ? 'Tối đa 500 ký tự' : undefined
}

/** Lỗi của một ngày bắt buộc. */
export function requiredDate(date: string, what: string): string | undefined {
  return date === '' ? `Chọn ${what}` : undefined
}

/** Lỗi của ngày cuối (có thể trống) đứng trước ngày đầu. */
export function endBefore(start: string, end: string): string | undefined {
  return end !== '' && start !== '' && end < start ? `Không được trước ${formatDate(start)}` : undefined
}

/** Còn lỗi nào không. */
export function hasErrors(errors: Record<string, string | undefined>): boolean {
  return Object.values(errors).some((error) => error !== undefined)
}

/** Chữ rỗng thành `undefined`, để không gửi trường trống. */
export function optional(value: string): string | undefined {
  return value.trim() === '' ? undefined : value.trim()
}
