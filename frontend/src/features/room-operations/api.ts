import { useQuery } from '@tanstack/react-query'

import { registry, unwrap, useCursorList, workspaceHeaders, type ApiError, type Present, type RegistrySchemas } from '@/api'
import { isId } from '@/lib/ids'

type S = RegistrySchemas
export type Report = Present<S['Report'], 'id' | 'reporterName' | 'ownerId' | 'ownerName' | 'severity' | 'status' | 'receivedAt' | 'channel' | 'description' | 'version'>
export type Suspension = Present<S['Suspension'], 'id' | 'placeId' | 'placeName' | 'ownerId' | 'ownerName' | 'reason' | 'startsOn' | 'reviewAt' | 'state' | 'version'>
export type OperationEvent = Present<S['Event'], 'id' | 'actorName' | 'action' | 'note' | 'at'>
export type ReportWork = Present<S['ReportWork'], 'id' | 'title' | 'status' | 'dueOn'>
export type AffectedStay = Present<S['AffectedStay'], 'id' | 'personName' | 'stage' | 'startDate' | 'restriction'>
export type ReportDetail = { report: Report; work: ReportWork[]; availableWork: ReportWork[]; suspensions: Suspension[]; events: OperationEvent[] }
export type SuspensionDetail = { suspension: Suspension; affected: AffectedStay[]; events: OperationEvent[] }
export type CreateReport = S['CreateReport']
export type ChangeReport = S['ChangeReport']
export type CreateSuspension = S['CreateSuspension']
export type ChangeSuspension = S['ChangeSuspension']

const refresh = { refreshAfterWrites: true }

export function useReports(ws: string, placeId: string | undefined, history: boolean) {
  return useCursorList<Report>({ queryKey: ['resident-reports', ws, placeId, history], meta: refresh, fetchPage: async (cursor) => {
    const data = await unwrap(registry.GET('/resident-reports', { params: {
      header: workspaceHeaders(ws), query: { placeId, history, before: cursor },
    } }))
    return { items: (data.items ?? []) as Report[], nextCursor: data.nextBefore ?? null }
  } })
}

export function useSuspensions(ws: string, placeId: string | undefined, history: boolean) {
  return useCursorList<Suspension>({ queryKey: ['room-suspensions', ws, placeId, history], meta: refresh, fetchPage: async (cursor) => {
    const data = await unwrap(registry.GET('/room-suspensions', { params: {
      header: workspaceHeaders(ws), query: { placeId, history, before: cursor },
    } }))
    return { items: (data.items ?? []) as Suspension[], nextCursor: data.nextBefore ?? null }
  } })
}

export function useReport(ws: string, id?: string) {
  return useQuery<ReportDetail, ApiError>({
    queryKey: ['resident-report', ws, id], enabled: isId(id), meta: refresh,
    queryFn: async () => await unwrap(registry.GET('/resident-reports/{id}', { params: { header: workspaceHeaders(ws), path: { id: id! } } })) as ReportDetail,
  })
}

export function useSuspension(ws: string, id?: string) {
  return useQuery<SuspensionDetail, ApiError>({
    queryKey: ['room-suspension', ws, id], enabled: isId(id), meta: refresh,
    queryFn: async () => await unwrap(registry.GET('/room-suspensions/{id}', { params: { header: workspaceHeaders(ws), path: { id: id! } } })) as SuspensionDetail,
  })
}

export async function createReport(ws: string, body: CreateReport) {
  return await unwrap(registry.POST('/resident-reports', { params: { header: workspaceHeaders(ws) }, body })) as ReportDetail
}

export async function changeReport(ws: string, id: string, body: ChangeReport) {
  return await unwrap(registry.POST('/resident-reports/{id}/actions', { params: { header: workspaceHeaders(ws), path: { id } }, body })) as ReportDetail
}

export async function createSuspension(ws: string, body: CreateSuspension) {
  return await unwrap(registry.POST('/room-suspensions', { params: { header: workspaceHeaders(ws) }, body })) as SuspensionDetail
}

export async function changeSuspension(ws: string, id: string, body: ChangeSuspension) {
  return await unwrap(registry.POST('/room-suspensions/{id}/actions', { params: { header: workspaceHeaders(ws), path: { id } }, body })) as SuspensionDetail
}
