import type { FormEventHandler, ReactNode } from 'react'

import { Button } from '@/components/ui/button'
import { DialogBody, DialogFooter } from '@/components/ui/dialog'

import { FormError } from './FormError'
import { VersionConflictAlert } from './VersionConflictAlert'

/** 409 "đã có người sửa": cách lấy bản mới. Có nó thì form khoá nút gửi cho tới khi lấy xong. */
export type Conflict = { onReload: () => void; isReloading: boolean }

/**
 * Form trong `FormDialog`: ô nhập cuộn ở giữa; lỗi chung, xung đột version và hai nút "Huỷ", gửi luôn
 * thấy ở dưới.
 *
 * @param pending lệnh ghi đang chạy
 * @param disabled chưa gửi được vì lý do khác (chưa chọn, danh sách ô chưa tải xong)
 * @param errors lỗi không thuộc ô nào
 */
export function DialogForm({
  onSubmit,
  onCancel,
  submitLabel,
  destructive = false,
  pending = false,
  disabled = false,
  conflict,
  errors = [],
  children,
}: {
  onSubmit: FormEventHandler<HTMLFormElement>
  onCancel: () => void
  submitLabel: string
  destructive?: boolean
  pending?: boolean
  disabled?: boolean
  conflict?: Conflict | null
  errors?: string[]
  children: ReactNode
}) {
  return (
    <form noValidate onSubmit={onSubmit} className="flex min-h-0 flex-1 flex-col">
      <DialogBody>{children}</DialogBody>
      {(conflict || errors.length > 0) && (
        <div className="flex shrink-0 flex-col gap-2 px-5 pb-4">
          {conflict && <VersionConflictAlert {...conflict} />}
          <FormError messages={errors} />
        </div>
      )}
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>
          Huỷ
        </Button>
        <Button type="submit" variant={destructive ? 'destructive' : 'default'} disabled={pending || disabled || conflict != null}>
          {submitLabel}
        </Button>
      </DialogFooter>
    </form>
  )
}
