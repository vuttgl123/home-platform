import type { Conflict } from '@/components/form/DialogForm'
import { useReload } from '@/components/form/useReload'

import { useFetchFreshItem } from '../queries'
import type { ItemDetail } from '../types'

/**
 * "Tải bản mới" cho các hộp thoại của một món: lấy bản mới nhất vào cache (trang nhận nó, nên `item` của
 * hộp thoại đổi theo), rồi xoá lỗi của lệnh ghi.
 */
export function useItemReload(ws: string, item: ItemDetail, resetError: () => void): Conflict {
  const fetchFresh = useFetchFreshItem(ws)
  return useReload(async () => {
    await fetchFresh(item.id)
    resetError()
  })
}
