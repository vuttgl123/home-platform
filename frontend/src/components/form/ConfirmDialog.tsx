import type { ReactNode } from 'react'

import type { ApiError } from '@/api'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogBody,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'

import { FormError } from './FormError'
import { VersionConflictAlert } from './VersionConflictAlert'

/**
 * Hỏi lại trước một việc khó quay lại (xoá, cấp mã mới). Bị từ chối thì hiện lý do ngay trong hộp.
 *
 * @param error lỗi của lệnh ghi, hoặc câu đã viết sẵn. Lỗi 409 "đã có người sửa" mà có `onReload` thì
 *   hiện nút "Tải bản mới" và khoá nút xác nhận.
 * @param onClose chạy khi người dùng đóng hộp; đưa `reset` của lệnh ghi vào đây để lần mở sau không còn lỗi cũ
 * @param children nội dung thêm dưới mô tả
 */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  destructive = false,
  pending = false,
  disabled = false,
  error = null,
  onReload,
  isReloading = false,
  onConfirm,
  onClose,
  children,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: ReactNode
  description?: ReactNode
  confirmLabel: string
  destructive?: boolean
  pending?: boolean
  disabled?: boolean
  error?: ApiError | string | null
  onReload?: () => void
  isReloading?: boolean
  onConfirm: () => void
  onClose?: () => void
  children?: ReactNode
}) {
  const conflict = onReload != null && error != null && typeof error !== 'string' && error.isVersionConflict
  const message = error == null || conflict ? null : typeof error === 'string' ? error : error.detail
  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose?.()
        onOpenChange(next)
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          {description && <AlertDialogDescription>{description}</AlertDialogDescription>}
        </AlertDialogHeader>
        <AlertDialogBody>
          {children}
          {conflict && <VersionConflictAlert onReload={onReload} isReloading={isReloading} />}
          <FormError messages={message ? [message] : []} />
        </AlertDialogBody>
        <AlertDialogFooter>
          <AlertDialogCancel>Huỷ</AlertDialogCancel>
          <AlertDialogAction variant={destructive ? 'destructive' : 'default'} disabled={pending || disabled || conflict} onClick={onConfirm}>
            {confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
