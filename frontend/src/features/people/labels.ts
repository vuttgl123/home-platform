import type { Tone } from '@/components/data/tones'

import type { Gender, OccupancyStage, OccupancyStatus, Relation, StayWarning } from './types'

export const RELATION_LABEL: Record<Relation, string> = {
  OWNER: 'Chủ',
  RESIDENT: 'Người ở',
  GUEST: 'Khách',
  STAFF: 'Nhân viên',
  OTHER: 'Khác',
}

export const STATUS_LABEL: Record<OccupancyStatus, string> = {
  CURRENT: 'Đang ở',
  UPCOMING: 'Sắp đến',
  PAST: 'Đã rời',
  CANCELLED: 'Đã hủy',
}

export const GENDER_LABEL: Record<Gender, string> = { MALE: 'Nam', FEMALE: 'Nữ', OTHER: 'Khác' }

/** Nghĩa màu của một dòng cư trú: đang ở, sắp đến (cần chuẩn bị), đã rời. */
export const OCCUPANCY_STATUS_TONE: Record<OccupancyStatus, Tone> = {
  CURRENT: 'success',
  UPCOMING: 'warning',
  PAST: 'neutral',
  CANCELLED: 'neutral',
}

/** Giai đoạn của một lượt (spec Đợt 13, H1). */
export const STAGE_LABEL: Record<OccupancyStage, string> = {
  RECORDED: 'Ghi theo ngày',
  PLANNED: 'Chờ nhận chỗ',
  ACTIVE: 'Đã nhận chỗ',
  ENDED: 'Đã trả chỗ',
  CANCELLED: 'Đã hủy',
}

/** Màu giai đoạn theo nghĩa của trạng thái: chờ nhận như sắp đến, đã nhận như đang ở. */
export const STAGE_TONE: Record<OccupancyStage, Tone> = {
  RECORDED: 'neutral',
  PLANNED: 'warning',
  ACTIVE: 'success',
  ENDED: 'neutral',
  CANCELLED: 'neutral',
}

/** Cảnh báo của một lượt, tính theo hôm nay (spec Đợt 13, H6). */
export const WARNING_LABEL: Record<StayWarning, string> = {
  OVERDUE_ARRIVAL: 'Quá hạn nhận',
  ARRIVAL_LAPSED: 'Đã qua khoảng xếp',
  OVERDUE_RETURN: 'Quá hạn trả',
  RETURN_PENDING: 'Chờ xác minh trả',
  REVIEW_DUE: 'Đến mốc xem lại',
}

/** Quá hạn cần làm ngay; chờ xác minh là việc đang dở; mốc xem lại là nhắc. */
export const WARNING_TONE: Record<StayWarning, Tone> = {
  OVERDUE_ARRIVAL: 'danger',
  ARRIVAL_LAPSED: 'danger',
  OVERDUE_RETURN: 'danger',
  RETURN_PENDING: 'info',
  REVIEW_DUE: 'warning',
}

/** Đường dẫn trang một lượt (spec Đợt 13, mục 5). */
export function stayPath(ws: string, id: string): string {
  return `/w/${ws}/stays/${id}`
}
