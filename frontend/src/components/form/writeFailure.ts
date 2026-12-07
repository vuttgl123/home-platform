import type { ApiError } from '@/api'

import type { Conflict } from './DialogForm'

/**
 * Lỗi của một lệnh ghi, ở dạng `DialogForm` nhận: 409 "đã có người sửa" thành nút "Tải bản mới", lỗi khác
 * thành câu chữ. Dùng cho form không gắn lỗi vào từng ô (`applyServerErrors` lo loại kia).
 */
export function writeFailure(error: ApiError | null, reload: Conflict): { conflict: Conflict | null; errors: string[] } {
  if (error?.isVersionConflict) return { conflict: reload, errors: [] }
  return { conflict: null, errors: error ? [error.detail] : [] }
}
