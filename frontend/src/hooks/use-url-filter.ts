import { useSearchParams } from 'react-router'

import { useDebouncedValue } from './use-debounced-value'

/**
 * Bộ lọc của một trang danh sách, nằm trên URL để chép đường dẫn gửi người khác. Ô nhập đổi URL ngay;
 * danh sách dùng `settled`, chậm hơn 300 ms, để không tải lại theo từng phím.
 *
 * @param read đọc bộ lọc từ URL; giá trị lạ bị bỏ qua
 * @param write ngược lại với `read`; điều kiện không lọc thì vắng khỏi URL
 * @returns `settledParams` để biết URL đã ổn định có khoá nào mà `read` chưa đọc được
 */
export function useUrlFilter<F>(read: (params: URLSearchParams) => F, write: (filter: F) => URLSearchParams) {
  const [searchParams, setSearchParams] = useSearchParams()
  const settledParams = new URLSearchParams(useDebouncedValue(searchParams.toString(), 300))
  return {
    filter: read(searchParams),
    settled: read(settledParams),
    settledParams,
    /** Đọc lại sau khi ghi: điều kiện không còn hợp với bộ lọc mới (mục riêng của loại cũ) rời cả URL. */
    update: (next: F) => setSearchParams(write(read(write(next))), { replace: true }),
  }
}
