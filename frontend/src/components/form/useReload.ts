import { useState } from 'react'

import { toast } from '@/components/ui/toast'

import type { Conflict } from './DialogForm'

/**
 * "Tải bản mới" sau một lần 409 "đã có người sửa". Kết quả đưa thẳng vào `DialogForm` (`conflict`) hay
 * `ConfirmDialog` (`onReload`, `isReloading`). Tải không được thì báo, hộp thoại giữ nguyên để thử lại.
 *
 * @param load lấy bản mới nhất, rồi xoá trạng thái lỗi của form
 */
export function useReload(load: () => Promise<void>): Conflict {
  const [isReloading, setIsReloading] = useState(false)
  async function run() {
    setIsReloading(true)
    try {
      await load()
    } catch (error) {
      toast.add({ title: `Chưa tải được bản mới. ${error instanceof Error ? error.message : ''}`.trim(), type: 'error' })
    } finally {
      setIsReloading(false)
    }
  }
  return { onReload: () => void run(), isReloading }
}
