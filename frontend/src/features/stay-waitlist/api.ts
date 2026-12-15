import { useQuery } from '@tanstack/react-query'

import { registry, unwrap, useCursorList, workspaceHeaders, type ApiError, type Present, type RegistrySchemas } from '@/api'
import { isId } from '@/lib/ids'

type S = RegistrySchemas
export type WaitingIntake = S['WaitingIntake']
export type WaitingChange = S['WaitingChange']
export type WaitingCriteria = S['WaitingCriteria']
export type WaitingNeed = Present<S['WaitingNeed'], 'id' | 'personId' | 'personName' | 'ownerId' | 'ownerName' | 'criteria' | 'status' | 'version'>
export type WaitingOffer = Present<S['WaitingOffer'], 'id' | 'placeId' | 'placeName' | 'startsOn' | 'endsOn' | 'offeredAt' | 'deadlineAt' | 'outcome' | 'channel'>
export type WaitingEvent = Present<S['WaitingEvent'], 'id' | 'actorName' | 'action' | 'note' | 'at'>
export type Availability = NonNullable<S['WaitingEntry']['roomAvailability']>
export type WaitingEntry = { id: string; need: WaitingNeed; activeOffer?: WaitingOffer | null; roomAvailability?: Availability | null }
export type WaitingDetails = { entry: Omit<WaitingEntry, 'id'>; offers: WaitingOffer[]; events: WaitingEvent[] }
export type MatchRoom = Present<S['VacancyResponse'], 'placeId' | 'name'> & { id: string }

const meta = { refreshAfterWrites: true }

type Filters = { roomId?: string; areaId?: string; ownerId?: string; from?: string; through?: string; due: boolean; history: boolean }

export function useWaitingNeeds(ws: string, filters: Filters, enabled = true) {
  return useCursorList<WaitingEntry>({ queryKey: ['stay-waitlist', ws, filters], meta, enabled, fetchPage: async (after) => {
    const data = await unwrap(registry.GET('/stay-waitlist', { params: { header: workspaceHeaders(ws), query: { ...filters, after } } }))
    const items = (data.items ?? []) as Omit<WaitingEntry, 'id'>[]
    return { items: items.map((row) => ({ ...row, id: row.need.id })), nextCursor: data.nextAfter ?? null }
  } })
}

export function useWaitingNeed(ws: string, id?: string) {
  return useQuery<WaitingDetails, ApiError>({ queryKey: ['waiting-need', ws, id], enabled: isId(id), meta,
    queryFn: async () => await unwrap(registry.GET('/stay-waitlist/{id}', { params: { header: workspaceHeaders(ws), path: { id: id! } } })) as WaitingDetails,
  })
}

export function useWaitingMatches(ws: string, id: string, enabled: boolean) {
  return useCursorList<MatchRoom>({ queryKey: ['waiting-matches', ws, id], enabled, meta, fetchPage: async (cursor) => {
    const data = await unwrap(registry.GET('/stay-waitlist/{id}/matches', { params: { header: workspaceHeaders(ws), path: { id }, query: { cursor } } }))
    const items = (data.items ?? []) as Omit<MatchRoom, 'id'>[]
    return { items: items.map((row) => ({ ...row, id: row.placeId })), nextCursor: data.nextCursor ?? null }
  } })
}

export async function createWaitingNeed(ws: string, body: WaitingIntake) {
  return await unwrap(registry.POST('/stay-waitlist', { params: { header: workspaceHeaders(ws) }, body })) as WaitingDetails
}

export async function changeWaitingNeed(ws: string, id: string, body: WaitingChange) {
  return await unwrap(registry.POST('/stay-waitlist/{id}/actions', { params: { header: workspaceHeaders(ws), path: { id } }, body })) as WaitingDetails
}
