import type { ReactNode } from 'react'

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'

/**
 * Hộp thoại chứa một form. Nội dung chỉ dựng khi mở, nên mỗi lần mở là một form mới; bên trong đặt
 * một `DialogForm` để tiêu đề và hàng nút đứng yên, chỉ các ô nhập cuộn.
 *
 * @param size `sm` một ô, `md` chọn nơi hay người, `lg` (mặc định) form nhiều ô, `xl` so sánh
 */
export function FormDialog({
  open,
  onOpenChange,
  title,
  description,
  size = 'lg',
  children,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: ReactNode
  description?: ReactNode
  size?: 'sm' | 'md' | 'lg' | 'xl'
  children: ReactNode
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size={size}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  )
}
