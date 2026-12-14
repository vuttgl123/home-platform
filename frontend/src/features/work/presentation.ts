import type { WorkStatus, WorkView } from './api'

export const WORK_STATUS: Record<WorkStatus, string> = {
  OPEN: 'Cần làm', IN_PROGRESS: 'Đang xử lý', VERIFY: 'Chờ xác nhận', DONE: 'Đã xong', NOT_APPLICABLE: 'Không còn áp dụng',
}

export function blocksHandover(row: WorkView) {
  return Boolean(row.work.blockingPrepId || row.work.sourceKey?.startsWith('PLACE_PREP:'))
}

export function workTitle(row: WorkView) {
  return row.work.sourceKey?.startsWith('PLACE_PREP:') ? row.work.expectedResult : row.work.title
}
