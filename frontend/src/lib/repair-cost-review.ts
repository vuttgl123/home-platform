import type { RegistrySchemas } from '@/api'

type ReviewStatus = NonNullable<RegistrySchemas['OutsourcedRepairReview']['status']>

export const reviewLabels: Record<ReviewStatus, string> = {
  AWAITING_COST: 'Chờ ghi chi thực tế',
  AWAITING_RECEIPT: 'Chờ chứng từ',
  NEEDS_REVIEW: 'Chờ đối soát',
  EXCEEDS_APPROVAL: 'Vượt mức duyệt',
  NO_APPROVAL: 'Chưa có mức duyệt',
  FOLLOW_UP: 'Đang theo dõi',
  RECONCILED: 'Đã đối soát',
  EXCEPTION: 'Đã ghi nhận ngoại lệ',
}
