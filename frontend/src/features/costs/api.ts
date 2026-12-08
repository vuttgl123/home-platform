import { registry, unwrap, workspaceHeaders } from '@/api'

import type { CostAmounts } from './types'

/** Tổng mọi lúc của một món. @throws ApiError 404 nếu món không có hay đã xoá */
export async function getItemCosts(ws: string, itemId: string): Promise<CostAmounts> {
  const call = registry.GET('/costs/items/{itemId}', { params: { header: workspaceHeaders(ws), path: { itemId } } })
  return (await unwrap(call)) as CostAmounts
}
