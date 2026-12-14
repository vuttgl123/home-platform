import { ToneBadge } from '@/components/data/ToneBadge'

import { OCCUPANCY_STATUS_TONE, STAGE_LABEL, STAGE_TONE, STATUS_LABEL, WARNING_LABEL, WARNING_TONE } from '../labels'
import type { Occupancy, StayWarning } from '../types'

/**
 * Nhãn của một lượt trong danh sách: giai đoạn với lượt có quản lý bàn giao; dòng ghi theo ngày thì
 * trạng thái theo ngày như trước Đợt 13 (Đang ở, Sắp đến, Đã rời).
 */
export function StayStageBadge({ row }: { row: Pick<Occupancy, 'stage' | 'status'> }) {
  return row.stage === 'RECORDED' ? (
    <ToneBadge tone={OCCUPANCY_STATUS_TONE[row.status]}>{STATUS_LABEL[row.status]}</ToneBadge>
  ) : (
    <ToneBadge tone={STAGE_TONE[row.stage]}>{STAGE_LABEL[row.stage]}</ToneBadge>
  )
}

/** Các cảnh báo của một lượt, mỗi cảnh báo một nhãn; không có thì không hiện gì. */
export function StayWarnings({ warnings }: { warnings: StayWarning[] }) {
  return warnings.map((warning) => (
    <ToneBadge key={warning} tone={WARNING_TONE[warning]}>
      {WARNING_LABEL[warning]}
    </ToneBadge>
  ))
}
