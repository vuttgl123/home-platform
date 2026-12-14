import { useState } from 'react'

import type { ApiError } from '@/api'
import { useCapacityCheck, type CapacityCheck } from '@/features/people'

export type DateRange = { from: string; to: string }

/** Kết quả kiểm sức chứa của khoảng đang nhập (spec Đợt 13, H7). */
export type CapacityGateState =
  | { kind: 'ok' }
  | { kind: 'unset' }
  | { kind: 'closed' }
  | { kind: 'full'; fullRanges: DateRange[] }

/** 409 do sức chứa: form hiện nó ở phần sức chứa, không thành một dòng lỗi chung. */
export function isCapacityRefusal(error: ApiError | null): boolean {
  return error?.code === 'OVER_CAPACITY' || error?.code === 'PLACE_NOT_FOR_STAYS'
}

/** 409 của lần gửi gần nhất đè lên câu kiểm lúc gõ: câu kiểm có thể đã cũ khi người khác vừa xếp chỗ. */
export function capacityGateState(check: CapacityCheck | undefined, refusal: ApiError | null): CapacityGateState {
  if (refusal?.code === 'PLACE_NOT_FOR_STAYS') return { kind: 'closed' }
  if (refusal?.code === 'OVER_CAPACITY') return { kind: 'full', fullRanges: (refusal.properties.fullRanges as DateRange[] | undefined) ?? [] }
  if (check === undefined) return { kind: 'ok' }
  if (check.capacity == null) return { kind: 'unset' }
  if (check.capacity === 0) return { kind: 'closed' }
  if (check.peak + 1 > check.capacity) return { kind: 'full', fullRanges: (check.fullRanges ?? []) as DateRange[] }
  return { kind: 'ok' }
}

export type CapacityGate = ReturnType<typeof useCapacityGate>

/**
 * Phần sức chứa của một form đổi kế hoạch: kiểm khi gõ, nhớ 409 của lần gửi gần nhất cho đúng địa điểm
 * và khoảng ngày đã gửi, giữ lý do vượt sức chứa và dấu "đã kiểm tra chỗ thực tế".
 *
 * @param placeId `null` là chưa chọn chỗ, hoặc khoảng này không cần kiểm (gia hạn ngắn lại)
 * @param error lỗi của lệnh ghi gần nhất
 */
export function useCapacityGate(
  ws: string,
  placeId: string | null,
  range: { startDate: string; endDate?: string; excludeOccupancyId?: string },
  error: ApiError | null,
) {
  const check = useCapacityCheck(ws, placeId, range)
  const key = `${placeId}|${range.startDate}|${range.endDate ?? ''}`
  const [sentKey, setSentKey] = useState<string | null>(null)
  const [reason, setReason] = useState('')
  const [checked, setChecked] = useState(false)
  const [problems, setProblems] = useState<{ reason?: string; checked?: string }>({})
  const refusal = isCapacityRefusal(error) && sentKey === key ? error : null
  const state: CapacityGateState = placeId == null ? { kind: 'ok' } : capacityGateState(check.data, refusal)
  return {
    state,
    reason,
    setReason,
    checked,
    setChecked,
    problems,
    /** Sức chứa 0: không gửi được. */
    blocked: state.kind === 'closed',
    /**
     * Gọi ngay trước khi gửi. `false` là chưa gửi được (đã hiện lỗi ở phần sức chứa); còn lại là lý do
     * vượt sức chứa để gửi kèm (`undefined` khi không cần).
     */
    prepare(): string | undefined | false {
      setSentKey(key)
      const next = {
        reason: state.kind === 'full' && reason.trim() === '' ? 'Nhập lý do vượt sức chứa' : undefined,
        checked: state.kind === 'unset' && !checked ? 'Đánh dấu khi đã kiểm tra chỗ thực tế' : undefined,
      }
      setProblems(next)
      if (state.kind === 'closed' || next.reason || next.checked) return false
      return state.kind === 'full' ? reason.trim() : undefined
    },
  }
}
