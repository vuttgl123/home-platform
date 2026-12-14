/**
 * `value` có dạng một `id` của backend (một dãy chữ số) hay không.
 *
 * `id` là số 64 bit, luôn được giữ ở dạng chuỗi. Một `id` lấy từ URL phải qua hàm này trước khi
 * gửi đi: backend trả 400 cho `id` sai dạng, còn người dùng cần thấy "Không tìm thấy".
 */
export function isId(value: string | null | undefined): value is string {
  return value != null && /^\d+$/.test(value)
}

export function randomRequestId() {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID()
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  bytes[6] = (bytes[6] & 15) | 64
  bytes[8] = (bytes[8] & 63) | 128
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
  return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join('-')
}
