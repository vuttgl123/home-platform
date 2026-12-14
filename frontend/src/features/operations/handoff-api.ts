import { registry, unwrap, workspaceHeaders, type CursorPage, type Present, type RegistrySchemas } from '@/api'
import type { PendingReview } from '@/features/inventory'
import type { WorkView } from '@/features/work'

export type ShiftScope = { shiftOn: string; placeId?: string }
export type ShiftSnapshot = { work: WorkView[]; reviews: PendingReview[] }
export type ShiftPreview = { fingerprint: string; snapshot: ShiftSnapshot }
export type ShiftPacketSummary = Present<RegistrySchemas['PacketSummary'], 'id' | 'shiftOn' | 'incomingName' | 'outgoingName' | 'createdAt'>
export type ShiftPacket = {
  summary: ShiftPacketSummary
  snapshot: ShiftSnapshot
  notes: Present<RegistrySchemas['Note'], 'id' | 'actorName' | 'note' | 'createdAt'>[]
}

export async function listShiftHandoffs(ws: string, scope: Partial<ShiftScope>, cursor?: string) {
  return await unwrap(registry.GET('/shift-handoffs', { params: { header: workspaceHeaders(ws), query: { ...scope, cursor } } })) as CursorPage<ShiftPacketSummary>
}

export async function previewShiftHandoff(ws: string, scope: ShiftScope) {
  return await unwrap(registry.GET('/shift-handoffs/preview', { params: { header: workspaceHeaders(ws), query: scope } })) as ShiftPreview
}

export async function closeShiftHandoff(ws: string, body: RegistrySchemas['CloseRequest']) {
  return await unwrap(registry.POST('/shift-handoffs', { params: { header: workspaceHeaders(ws) }, body })) as ShiftPacket
}

export async function getShiftHandoff(ws: string, id: string) {
  return await unwrap(registry.GET('/shift-handoffs/{id}', { params: { header: workspaceHeaders(ws), path: { id } } })) as ShiftPacket
}

export async function annotateShiftHandoff(ws: string, id: string, body: { actorId: string; note: string }) {
  return await unwrap(registry.POST('/shift-handoffs/{id}/notes', { params: { header: workspaceHeaders(ws), path: { id } }, body })) as ShiftPacket
}
