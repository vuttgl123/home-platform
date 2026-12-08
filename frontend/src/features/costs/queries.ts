import { useQuery } from '@tanstack/react-query'

import type { ApiError } from '@/api'

import { getCostItems, getCostPlaces, getCostTimeline, getItemCosts } from './api'
import type { CostAmounts, CostItems, CostPlaces, CostScope, CostTimeline } from './types'

export const costKeys = {
  timeline: (ws: string, scope: CostScope) => ['costs', ws, 'timeline', scope] as const,
  places: (ws: string, scope: CostScope) => ['costs', ws, 'places', scope] as const,
  items: (ws: string, scope: CostScope) => ['costs', ws, 'items', scope] as const,
  item: (ws: string, itemId: string) => ['costs', ws, 'item', itemId] as const,
}

/** Chi phí gộp từ món đồ, bảo trì và địa điểm: luôn coi là cũ, và mọi lệnh ghi thành công làm nó đọc lại. */
const DERIVED = { staleTime: 0, meta: { refreshAfterWrites: true } }

/** Chi phí theo tháng hay năm, và tổng của kỳ. */
export function useCostTimeline(ws: string, scope: CostScope) {
  return useQuery<CostTimeline, ApiError>({ queryKey: costKeys.timeline(ws, scope), queryFn: () => getCostTimeline(ws, scope), ...DERIVED })
}

/** Chi phí của các địa điểm ngay bên trong nơi đang xem. */
export function useCostPlaces(ws: string, scope: CostScope) {
  return useQuery<CostPlaces, ApiError>({ queryKey: costKeys.places(ws, scope), queryFn: () => getCostPlaces(ws, scope), ...DERIVED })
}

/** Các món chi nhiều nhất. */
export function useCostItems(ws: string, scope: CostScope) {
  return useQuery<CostItems, ApiError>({ queryKey: costKeys.items(ws, scope), queryFn: () => getCostItems(ws, scope), ...DERIVED })
}

/** Tiền đã chi cho một món, mọi lúc. */
export function useItemCosts(ws: string, itemId: string) {
  return useQuery<CostAmounts, ApiError>({ queryKey: costKeys.item(ws, itemId), queryFn: () => getItemCosts(ws, itemId), ...DERIVED })
}
