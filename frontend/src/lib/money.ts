// Tiền là số nguyên đồng. Backend gửi và nhận nó ở dạng chuỗi chữ số, nên ở đây không đổi qua `number` khi cần đúng từng đồng.

/** Số tiền lớn nhất của một món hay một lần bảo trì, như backend (`ItemService.MAX_AMOUNT`). */
const MAX_AMOUNT = 999_999_999_999

/** Chữ số liền nhau, hay chia nhóm ba bằng một loại dấu (chấm, phẩy, khoảng trắng); cùng luật với cột Giá mua của file Excel. */
const AMOUNT = /^(\d+|\d{1,3}(\.\d{3})+|\d{1,3}(,\d{3})+|\d{1,3}(\s\d{3})+)$/

const UNITS = [
  { size: 1_000_000_000, name: 'tỷ' },
  { size: 1_000_000, name: 'tr' },
  { size: 1_000, name: 'N' },
]

const short = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 2 })

/** `'1250000'` → `'1.250.000'`. */
export function groupDigits(digits: string): string {
  return digits.replace(/\B(?=(\d{3})+$)/g, '.')
}

/** `'1250000'` → `'1.250.000 ₫'`; khoảng trắng không ngắt dòng, nên ký hiệu không rơi xuống dòng dưới. */
export function formatMoney(amount: string | number): string {
  return `${groupDigits(String(amount))} ₫`
}

/** Số tiền gọn cho trục biểu đồ: `950 N` (nghìn), `1,25 tr`, `2,5 tỷ`. */
export function formatMoneyShort(amount: number): string {
  for (const { size, name } of UNITS) {
    // So sau khi làm tròn tới hai số lẻ: 999.999 là "1 tr", không phải "1.000 N".
    const value = Math.round((amount / size) * 100) / 100
    if (value >= 1) return `${short.format(value)} ${name}`
  }
  return short.format(amount)
}

/** Lời nhắn của form khi `parseMoneyText` không đọc được. */
export const BAD_MONEY = 'Số nguyên đồng, ví dụ 1.250.000'

/**
 * Đọc số tiền gõ tay thành chuỗi chữ số. Dấu đứng sai chỗ (`1,5`, `12.50`) là sai chứ không đoán nghĩa.
 * @returns `null` khi trống, `undefined` khi không đọc được hay quá lớn
 */
export function parseMoneyText(text: string): string | null | undefined {
  const trimmed = text.trim()
  if (trimmed === '') return null
  if (!AMOUNT.test(trimmed)) return undefined
  const digits = trimmed.replace(/\D/g, '').replace(/^0+(?=\d)/, '')
  return Number(digits) <= MAX_AMOUNT ? digits : undefined
}

/** Giá một cái, làm tròn tới đồng. */
export function perUnit(amount: string, quantity: number): string {
  return String(Math.round(Number(amount) / quantity))
}
