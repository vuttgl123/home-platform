import { registry, unwrap, workspaceHeaders } from '@/api'

import type { CostAmounts, CostItems, CostPlaces, CostScope, CostTimeline } from './types'

const inScope = (ws: string, { from, to, rootId, categoryId }: CostScope) => ({
  header: workspaceHeaders(ws),
  query: { from, to, rootId: rootId ?? undefined, categoryId: categoryId ?? undefined },
})

/** @throws ApiError 404 nếu địa điểm hay nhóm không có */
export async function getCostTimeline(ws: string, scope: CostScope): Promise<CostTimeline> {
  const { header, query } = inScope(ws, scope)
  return (await unwrap(registry.GET('/costs/timeline', { params: { header, query: { unit: scope.unit, ...query } } }))) as CostTimeline
}

/** @throws ApiError 404 nếu địa điểm hay nhóm không có */
export async function getCostPlaces(ws: string, scope: CostScope): Promise<CostPlaces> {
  return (await unwrap(registry.GET('/costs/places', { params: inScope(ws, scope) }))) as CostPlaces
}

/** @throws ApiError 404 nếu địa điểm hay nhóm không có */
export async function getCostItems(ws: string, scope: CostScope): Promise<CostItems> {
  return (await unwrap(registry.GET('/costs/items', { params: inScope(ws, scope) }))) as CostItems
}

/** Tổng mọi lúc của một món. @throws ApiError 404 nếu món không có hay đã xoá */
export async function getItemCosts(ws: string, itemId: string): Promise<CostAmounts> {
  const call = registry.GET('/costs/items/{itemId}', { params: { header: workspaceHeaders(ws), path: { itemId } } })
  return (await unwrap(call)) as CostAmounts
}
