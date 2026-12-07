import type { ApiError } from '@/api'

import { ConfirmDialog } from './ConfirmDialog'
import type { Conflict } from './DialogForm'

/**
 * Hỏi lại trước khi cấp mã mới cho một địa điểm hay món đồ. Có mã thì nói rõ mã cũ sẽ không còn
 * dùng được; chưa có mã thì chỉ báo mã sẽ theo dạng mã của Danh mục.
 */
export function ReissueCodeDialog({
  open,
  onOpenChange,
  name,
  code,
  pending,
  error,
  reload,
  onConfirm,
  onClose,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  name: string
  code: string | null
  pending: boolean
  error: ApiError | null
  reload: Conflict
  onConfirm: () => void
  onClose: () => void
}) {
  const action = code ? 'Cấp mã mới' : 'Cấp mã'
  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title={`${action} cho ${name}?`}
      description={
        code
          ? `Mã hiện tại ${code} sẽ không còn tìm ra bản ghi này. Nhãn đã in theo mã cũ sẽ sai. Mã cũ không được cấp lại cho bản ghi nào khác.`
          : 'Hệ thống sẽ cấp một mã theo dạng mã đang đặt trong Danh mục.'
      }
      confirmLabel={action}
      pending={pending}
      error={error}
      {...reload}
      onConfirm={onConfirm}
      onClose={onClose}
    />
  )
}
