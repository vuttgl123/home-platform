import { useQuery } from '@tanstack/react-query'

import { registry, unwrap, workspaceHeaders, type Present, type RegistrySchemas } from '@/api'

export type RepairChange = RegistrySchemas['OutsourcedRepairChange']
export type Repair = Present<RegistrySchemas['OutsourcedRepairDetail'], 'version' | 'stage'>
export type RepairQuote = Present<RegistrySchemas['OutsourcedQuote'], 'revision' | 'vendor' | 'amount' | 'validThrough'>

export const repairKey = (ws: string, id: string) => ['work-items', ws, id, 'outsourced-repair'] as const
const params = (ws: string, id: string) => ({ path: { id }, header: workspaceHeaders(ws) })

export function useOutsourcedRepair(ws: string, id: string, enabled: boolean) {
  return useQuery({ queryKey: repairKey(ws, id), enabled, meta: { refreshAfterWrites: true },
    queryFn: () => unwrap(registry.GET('/work-items/{id}/outsourced-repair', { params: params(ws, id) })) })
}

export function changeRepair(ws: string, id: string, body: RepairChange) {
  return unwrap(registry.POST('/work-items/{id}/outsourced-repair/actions', { params: params(ws, id), body }))
}
