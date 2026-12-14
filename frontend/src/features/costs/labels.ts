import type { Tone } from '@/components/data/tones'

import type { CostPeriodChoice } from './costFilter'

export type CostKind = 'purchase' | 'repair' | 'service'

/**
 * Ba loại chi theo thứ tự hiển thị. Màu của sửa chữa, bảo trì trùng với nhãn trong nhật ký bảo trì
 * (`MAINTENANCE_KIND_TONE`), để một màu chỉ có một nghĩa.
 */
export const COST_KINDS: { kind: CostKind; label: string; tone: Tone }[] = [
  { kind: 'purchase', label: 'Mua', tone: 'primary' },
  { kind: 'repair', label: 'Sửa chữa', tone: 'warning' },
  { kind: 'service', label: 'Bảo trì', tone: 'info' },
]

export const WORK_COST_KIND = { kind: 'operation', label: 'Xử lý công việc', tone: 'violet' } as const

/** Chỉ chỗ ghi tiền, cho những nơi chưa có khoản chi nào. */
export const HOW_TO_RECORD_COSTS = 'Ghi giá mua trên món đồ, tiền bảo trì hoặc chi phí xử lý trên hồ sơ việc.'

/** Kỳ đang xem, viết giữa câu: "12 tháng gần nhất", "năm 2025", "mọi lúc". */
export function choiceLabel(period: CostPeriodChoice): string {
  if (period === '12m') return '12 tháng gần nhất'
  return period === 'all' ? 'mọi lúc' : `năm ${period}`
}

/** `'2026-03'` → `'03/2026'`; năm giữ nguyên. */
export function periodLabel(period: string): string {
  const [year, month] = period.split('-')
  return month ? `${month}/${year}` : year
}
