import type { ReactNode } from 'react'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogNotice,
  DialogTitle,
} from '@/components/ui/dialog'

/**
 * Hộp thoại để xem: nội dung cuộn ở giữa, nút "Đóng" luôn thấy. Nơi dùng chỉ dựng nó khi cần mở.
 *
 * @param notice phần không cuộn ngay trên hàng nút: lỗi, hoặc ô nhập của việc sắp xác nhận
 * @param actions các nút sau nút "Đóng"
 */
export function ViewDialog({
  onClose,
  title,
  description,
  size = 'lg',
  notice,
  actions,
  children,
}: {
  onClose: () => void
  title: ReactNode
  description?: ReactNode
  size?: 'md' | 'lg' | 'xl'
  notice?: ReactNode
  actions?: ReactNode
  children: ReactNode
}) {
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent size={size}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        <DialogBody>{children}</DialogBody>
        <DialogNotice>{notice}</DialogNotice>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose}>
            Đóng
          </Button>
          {actions}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
