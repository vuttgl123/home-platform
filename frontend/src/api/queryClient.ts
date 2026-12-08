import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query'

import { ApiError } from './errors'

/** Lỗi có thể tự hết khi gọi lại: không tới được máy chủ, hoặc máy chủ đang trục trặc. */
function isTransient(error: unknown): boolean {
  return error instanceof ApiError && (error.status === 0 || error.status >= 500)
}

/**
 * Làm cũ mọi câu đọc có `meta: { refreshAfterWrites: true }`. Lệnh ghi qua `useMutation` tự gọi; lệnh ghi không qua
 * đó (nút "Hoàn tác") thì tự gọi hàm này.
 */
export function refreshAfterWrites(queryClient: QueryClient): void {
  void queryClient.invalidateQueries({ predicate: (query) => query.meta?.refreshAfterWrites === true })
}

/**
 * Cache dữ liệu server của ứng dụng.
 *
 * - Dữ liệu được coi là mới trong 30 giây; sau một lệnh ghi, hook của lệnh đó tự làm cũ những
 *   khoá liên quan.
 * - Không tải lại khi quay lại cửa sổ: cây địa điểm có nhiều danh sách đang mở, tải lại cả loạt
 *   mỗi lần đổi cửa sổ là thừa.
 * - Lệnh đọc thử lại một lần với lỗi tạm thời; lỗi 4xx và mọi lệnh ghi không thử lại.
 * - Câu đọc gộp số liệu từ mọi loại bản ghi (trang tổng quan) không biết lệnh ghi nào đụng tới nó.
 *   Nó tự đánh dấu `meta: { refreshAfterWrites: true }`, và mọi lệnh ghi thành công làm nó cũ.
 */
export function createQueryClient(): QueryClient {
  const queryClient: QueryClient = new QueryClient({
    mutationCache: new MutationCache({
      onSuccess: () => refreshAfterWrites(queryClient),
    }),
    queryCache: new QueryCache({
      onError: (error) => {
        // Lỗi 4xx là kết quả bình thường (không tìm thấy, sai dữ liệu); phần còn lại cần được biết.
        if (!(error instanceof ApiError) || isTransient(error)) {
          console.error(error)
        }
      },
    }),
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        refetchOnWindowFocus: false,
        retry: (failureCount, error) => failureCount < 1 && isTransient(error),
      },
      mutations: { retry: false },
    },
  })
  return queryClient
}
