import { useQuery } from '@tanstack/react-query'

import type { ApiError } from '@/api'

import { getItemCosts } from './api'
import type { CostAmounts } from './types'

export const costKeys = {
  item: (ws: string, itemId: string) => ['costs', ws, 'item', itemId] as const,
}

/** Chi phí gộp từ món đồ, bảo trì và địa điểm: luôn coi là cũ, và mọi lệnh ghi thành công làm nó đọc lại. */
const DERIVED = { staleTime: 0, meta: { refreshAfterWrites: true } }

/** Tiền đã chi cho một món, mọi lúc. */
export function useItemCosts(ws: string, itemId: string) {
  return useQuery<CostAmounts, ApiError>({ queryKey: costKeys.item(ws, itemId), queryFn: () => getItemCosts(ws, itemId), ...DERIVED })
}
