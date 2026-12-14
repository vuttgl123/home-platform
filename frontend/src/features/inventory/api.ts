import { registry, unwrap, workspaceHeaders, type CursorPage, type Present, type RegistrySchemas } from '@/api'

type Schemas = RegistrySchemas
export type LabelKind = 'ITEM' | 'PLACE'
export type Inventory = Present<Schemas['Inventory'], 'id' | 'name' | 'inspectorId' | 'managerId' | 'status' | 'version' | 'snapshotAt'>
export type Room = Present<Schemas['Room'], 'placeId' | 'name'>
export type Expected = Present<Schemas['Expected'], 'placeId' | 'itemId' | 'name' | 'quantity'>
export type Observation = Present<Schemas['Observation'], 'id' | 'placeId' | 'conditionState' | 'identification' | 'observedAt'>
export type PendingReview = Present<Schemas['PendingReview'], 'id' | 'inventoryId' | 'inventoryName' | 'placeId' | 'placeName' | 'condition' | 'observedAt'>
export type Decision = Present<Schemas['Decision'], 'id' | 'placeId' | 'outcome' | 'reviewedAt' | 'note'>
export type InventoryView = { inventory: Inventory; rooms: Room[]; expected: Expected[]; observations: Observation[]; decisions: Decision[] }
export type Label = Present<Schemas['Label'], 'id' | 'code' | 'name' | 'kind'>
export type Condition = Observation['conditionState']
export type Outcome = Decision['outcome']
export const CONDITION: Record<Condition, string> = { OK: 'Có mặt, bình thường', DAMAGED: 'Có mặt, hỏng', NOT_FOUND: 'Chưa thấy', UNVERIFIED: 'Chưa xác minh' }
export const INVENTORY_STATUS: Record<Inventory['status'], string> = { OPEN: 'Đang kiểm', SUBMITTED: 'Chờ đối chiếu', CONFIRMED: 'Đã xác nhận' }
type Phase = { version: number; personId: string }
export type ObservationInput = { version: number; placeId: string; itemId?: string; condition: Condition; identification: Observation['identification']; inspectorId: string;
  scannedCode?: string; note?: string; itemName?: string; quantity?: number; previousId?: string; observedAt?: string; requestId?: string; requireUnchanged?: boolean }
type Review = { version: number; placeId: string; itemId?: string; outcome: Outcome; note: string; reviewerId: string;
  observationId?: string; replacesId?: string; quantity?: number; needsWork?: boolean; workId?: string; assigneeId?: string; dueOn?: string; blocksHandover?: boolean }

const inWorkspace = (ws: string) => ({ header: workspaceHeaders(ws) })
const at = (ws: string, id: string) => ({ ...inWorkspace(ws), path: { id } })

export async function listInventories(ws: string, cursor?: string): Promise<CursorPage<Inventory>> {
  return await unwrap(registry.GET('/inventories', { params: { ...inWorkspace(ws), query: { cursor } } })) as CursorPage<Inventory>
}

export async function listPendingReviews(ws: string, shiftOn: string, placeId?: string, cursor?: string): Promise<CursorPage<PendingReview>> {
  return await unwrap(registry.GET('/inventories/review-queue', { params: { ...inWorkspace(ws), query: { shiftOn, placeId, cursor } } })) as CursorPage<PendingReview>
}

export async function getInventory(ws: string, id: string): Promise<InventoryView> {
  return await unwrap(registry.GET('/inventories/{id}', { params: at(ws, id) })) as InventoryView
}

export async function createInventory(ws: string, body: { name: string; placeIds: string[]; inspectorId: string; managerId: string }): Promise<InventoryView> {
  return await unwrap(registry.POST('/inventories', { params: inWorkspace(ws), body })) as InventoryView
}

export async function enterRoom(ws: string, id: string, placeId: string, body: Phase & { scannedCode?: string }): Promise<InventoryView> {
  return await unwrap(registry.POST('/inventories/{id}/rooms/{placeId}/enter', { params: { ...inWorkspace(ws), path: { id, placeId } }, body })) as InventoryView
}

export async function finishRoom(ws: string, id: string, placeId: string, body: Phase): Promise<InventoryView> {
  return await unwrap(registry.POST('/inventories/{id}/rooms/{placeId}/counted', { params: { ...inWorkspace(ws), path: { id, placeId } }, body })) as InventoryView
}

export async function recordObservation(ws: string, id: string, body: ObservationInput): Promise<InventoryView> {
  return await unwrap(registry.POST('/inventories/{id}/observations', { params: at(ws, id), body })) as InventoryView
}

export async function recordDecision(ws: string, id: string, body: Review): Promise<InventoryView> {
  return await unwrap(registry.POST('/inventories/{id}/decisions', { params: at(ws, id), body })) as InventoryView
}

export async function submitInventory(ws: string, id: string, body: Phase): Promise<InventoryView> {
  return await unwrap(registry.POST('/inventories/{id}/submit', { params: at(ws, id), body })) as InventoryView
}

export async function confirmInventory(ws: string, id: string, body: Phase): Promise<InventoryView> {
  return await unwrap(registry.POST('/inventories/{id}/confirm', { params: at(ws, id), body })) as InventoryView
}

export async function identifyLabel(ws: string, kind: LabelKind, code: string): Promise<Label> {
  return await unwrap(registry.GET('/inventories/identify', { params: { ...inWorkspace(ws), query: { kind, code } } })) as Label
}

export async function listLabels(ws: string, kind: LabelKind, rootId?: string, categoryId?: string, cursor?: string): Promise<CursorPage<Label>> {
  return await unwrap(registry.GET('/inventories/labels', { params: { ...inWorkspace(ws), query: { kind, rootId, categoryId, cursor } } })) as CursorPage<Label>
}
