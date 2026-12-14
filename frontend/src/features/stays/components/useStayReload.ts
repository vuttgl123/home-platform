import { useQueryClient } from '@tanstack/react-query'

import type { Conflict } from '@/components/form/DialogForm'
import { useReload } from '@/components/form/useReload'

import { getStay } from '../api'
import { stayKeys } from '../queries'
import type { Stay } from '../types'

/** "Tải bản mới" sau 409 "đã có người sửa" trên một lượt: đọc lại lượt, rồi xoá lỗi của lệnh ghi. */
export function useStayReload(ws: string, stay: Stay, reset: () => void): Conflict {
  const queryClient = useQueryClient()
  return useReload(async () => {
    await queryClient.fetchQuery({ queryKey: stayKeys.detail(ws, stay.id), queryFn: () => getStay(ws, stay.id), staleTime: 0 })
    reset()
  })
}
