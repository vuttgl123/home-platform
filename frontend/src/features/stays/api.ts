import { registry, unwrap, workspaceHeaders } from '@/api'

import type {
  CheckInBody,
  CheckOutBody,
  FollowUpBody,
  Handover,
  HandoverCorrectionBody,
  HandoverDraftBody,
  HandoverKind,
  HandoverLine,
  PlacePrep,
  PlacePrepBody,
  PlacePrepClearBody,
  ResolveBody,
  Stay,
  StayCancelBody,
  StayContactBody,
  StayCorrectBody,
  StayDocument,
  StayDocumentBody,
  StayDocumentUpdateBody,
  StayEvent,
  StayExtendBody,
  StayMoveBody,
  StayPlanBody,
  StayReinstateBody,
  StayRescheduleBody,
  StayReturnReportBody,
} from './types'

const at = (ws: string, id: string) => ({ params: { header: workspaceHeaders(ws), path: { id } } })

// Lượt

/** @throws ApiError 404 nếu không có hoặc đã xoá */
export async function getStay(ws: string, id: string): Promise<Stay> {
  return (await unwrap(registry.GET('/occupancies/{id}', at(ws, id)))) as Stay
}

/** Nhật ký của lượt, cũ nhất trước (H11). */
export async function listStayEvents(ws: string, id: string): Promise<StayEvent[]> {
  return (await unwrap(registry.GET('/occupancies/{id}/events', at(ws, id)))) as StayEvent[]
}

/**
 * Xếp chỗ: tạo lượt chờ nhận (H8).
 * @throws ApiError 409 `OVER_CAPACITY` (kèm `peak`, `fullRanges`) khi chưa có `overCapacityReason`, `PLACE_NOT_FOR_STAYS`
 */
export async function planStay(ws: string, body: StayPlanBody): Promise<Stay> {
  return (await unwrap(registry.POST('/occupancies/plan', { params: { header: workspaceHeaders(ws) }, body }))) as Stay
}

export async function rescheduleStay(ws: string, id: string, body: StayRescheduleBody): Promise<Stay> {
  return (await unwrap(registry.POST('/occupancies/{id}/reschedule', { ...at(ws, id), body }))) as Stay
}

export async function extendStay(ws: string, id: string, body: StayExtendBody): Promise<Stay> {
  return (await unwrap(registry.POST('/occupancies/{id}/extend', { ...at(ws, id), body }))) as Stay
}

export async function contactStay(ws: string, id: string, body: StayContactBody): Promise<Stay> {
  return (await unwrap(registry.POST('/occupancies/{id}/contact', { ...at(ws, id), body }))) as Stay
}

export async function reportReturn(ws: string, id: string, body: StayReturnReportBody): Promise<Stay> {
  return (await unwrap(registry.POST('/occupancies/{id}/report-return', { ...at(ws, id), body }))) as Stay
}

export async function cancelStay(ws: string, id: string, body: StayCancelBody): Promise<Stay> {
  return (await unwrap(registry.POST('/occupancies/{id}/cancel', { ...at(ws, id), body }))) as Stay
}

export async function reinstateStay(ws: string, id: string, body: StayReinstateBody): Promise<Stay> {
  return (await unwrap(registry.POST('/occupancies/{id}/reinstate', { ...at(ws, id), body }))) as Stay
}

/** Chuyển chỗ: trả về lượt mới ở chỗ mới (H8). */
export async function moveStay(ws: string, id: string, body: StayMoveBody): Promise<Stay> {
  return (await unwrap(registry.POST('/occupancies/{id}/move', { ...at(ws, id), body }))) as Stay
}

export async function correctStay(ws: string, id: string, body: StayCorrectBody): Promise<Stay> {
  return (await unwrap(registry.POST('/occupancies/{id}/correct', { ...at(ws, id), body }))) as Stay
}

// Biên bản

/** @throws ApiError 409 `PLACE_NOT_READY` khi địa điểm còn cần chuẩn bị */
export async function checkIn(ws: string, id: string, body: CheckInBody): Promise<Stay> {
  return (await unwrap(registry.POST('/occupancies/{id}/check-in', { ...at(ws, id), body }))) as Stay
}

/** @throws ApiError 400 khi thiếu một mục của biên bản nhận */
export async function checkOut(ws: string, id: string, body: CheckOutBody): Promise<Stay> {
  return (await unwrap(registry.POST('/occupancies/{id}/check-out', { ...at(ws, id), body }))) as Stay
}

export async function listHandovers(ws: string, id: string): Promise<Handover[]> {
  return (await unwrap(registry.GET('/occupancies/{id}/handovers', at(ws, id)))) as Handover[]
}

export async function saveHandoverDraft(ws: string, id: string, kind: HandoverKind, body: HandoverDraftBody): Promise<Handover> {
  const call = registry.PUT('/occupancies/{id}/handovers/{kind}/draft', {
    params: { header: workspaceHeaders(ws), path: { id, kind } },
    body,
  })
  return (await unwrap(call)) as Handover
}

export async function deleteHandoverDraft(ws: string, id: string, kind: HandoverKind, version: number): Promise<void> {
  await unwrap(
    registry.DELETE('/occupancies/{id}/handovers/{kind}/draft', {
      params: { header: workspaceHeaders(ws), path: { id, kind }, query: { version } },
    }),
  )
}

export async function correctHandover(ws: string, id: string, body: HandoverCorrectionBody): Promise<Handover> {
  return (await unwrap(registry.POST('/handovers/{id}/correct', { ...at(ws, id), body }))) as Handover
}

export async function followUpLine(ws: string, id: string, body: FollowUpBody): Promise<HandoverLine> {
  return (await unwrap(registry.PUT('/handover-lines/{id}/follow-up', { ...at(ws, id), body }))) as HandoverLine
}

export async function resolveLine(ws: string, id: string, body: ResolveBody): Promise<HandoverLine> {
  return (await unwrap(registry.POST('/handover-lines/{id}/resolve', { ...at(ws, id), body }))) as HandoverLine
}

// Giấy tờ

export async function listStayDocuments(ws: string, id: string): Promise<StayDocument[]> {
  return (await unwrap(registry.GET('/occupancies/{id}/documents', at(ws, id)))) as StayDocument[]
}

export async function addStayDocument(ws: string, occupancyId: string, body: StayDocumentBody): Promise<StayDocument> {
  return (await unwrap(registry.POST('/occupancies/{id}/documents', { ...at(ws, occupancyId), body }))) as StayDocument
}

export async function updateStayDocument(ws: string, id: string, body: StayDocumentUpdateBody): Promise<StayDocument> {
  return (await unwrap(registry.PUT('/stay-documents/{id}', { ...at(ws, id), body }))) as StayDocument
}

/** Gia hạn: dòng mới thay dòng `id` (H12). @throws ApiError 409 nếu dòng đó đã được gia hạn */
export async function renewStayDocument(ws: string, id: string, body: StayDocumentUpdateBody): Promise<StayDocument> {
  return (await unwrap(registry.POST('/stay-documents/{id}/renew', { ...at(ws, id), body }))) as StayDocument
}

export async function deleteStayDocument(ws: string, id: string, version: number): Promise<void> {
  await unwrap(
    registry.DELETE('/stay-documents/{id}', { params: { header: workspaceHeaders(ws), path: { id }, query: { version } } }),
  )
}

// Cần chuẩn bị

/** Điều kiện của một địa điểm; `all` là kể cả điều kiện đã xong. */
export async function listPlacePrep(ws: string, placeId: string, all = false): Promise<PlacePrep[]> {
  const call = registry.GET('/places/{id}/prep', {
    params: { header: workspaceHeaders(ws), path: { id: placeId }, query: { all } },
  })
  return (await unwrap(call)) as PlacePrep[]
}

export async function addPlacePrep(ws: string, placeId: string, body: PlacePrepBody): Promise<PlacePrep> {
  return (await unwrap(registry.POST('/places/{id}/prep', { ...at(ws, placeId), body }))) as PlacePrep
}

export async function clearPlacePrep(ws: string, id: string, body: PlacePrepClearBody): Promise<PlacePrep> {
  return (await unwrap(registry.POST('/place-preps/{id}/clear', { ...at(ws, id), body }))) as PlacePrep
}
