import { useQuery } from '@tanstack/react-query'

import { registry, unwrap, workspaceHeaders, type Present, type RegistrySchemas } from '@/api'

export type WarrantyView = RegistrySchemas['RepairWarrantyView']
export type WarrantyTermsInput = RegistrySchemas['RepairWarrantyTermsInput']
export type WarrantyIntake = RegistrySchemas['RepairWarrantyIntake']
export type WarrantyChange = RegistrySchemas['RepairWarrantyChange']
export type WarrantyCase = Present<RegistrySchemas['RepairWarrantyCase'], 'id' | 'sourceWorkId' | 'version' | 'stage' | 'fault'>
export type WarrantyCaseDetail = Omit<RegistrySchemas['RepairWarrantyCaseDetail'], 'incident'> & { incident: WarrantyCase }

export const warrantyKey = (ws: string, id: string) => ['work-items', ws, id, 'repair-warranty'] as const
const params = (ws: string, id: string) => ({ path: { id }, header: workspaceHeaders(ws) })

export function useRepairWarranty(ws: string, id: string, enabled: boolean) {
  return useQuery({ queryKey: warrantyKey(ws, id), enabled, meta: { refreshAfterWrites: true },
    queryFn: () => unwrap(registry.GET('/work-items/{id}/repair-warranty', { params: params(ws, id) })) })
}

export function saveWarrantyTerms(ws: string, id: string, body: WarrantyTermsInput) {
  return unwrap(registry.PUT('/work-items/{id}/repair-warranty/terms', { params: params(ws, id), body }))
}

export function createWarrantyCase(ws: string, id: string, body: WarrantyIntake) {
  return unwrap(registry.POST('/work-items/{id}/repair-warranty/cases', { params: params(ws, id), body }))
}

export function changeWarrantyCase(ws: string, id: string, caseId: string, body: WarrantyChange) {
  return unwrap(registry.POST('/work-items/{id}/repair-warranty/cases/{caseId}/actions', {
    params: { ...params(ws, id), path: { id, caseId } }, body,
  }))
}
