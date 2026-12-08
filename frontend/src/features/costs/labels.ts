import type { Tone } from '@/components/data/tones'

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
