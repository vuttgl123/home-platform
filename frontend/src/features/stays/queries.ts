import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query'

import type { ApiError } from '@/api'
import { occupancyKeys, refreshOccupancies } from '@/features/people'
import { isId } from '@/lib/ids'

import {
  addPlacePrep,
  addStayDocument,
  cancelStay,
  checkIn,
  checkOut,
  clearPlacePrep,
  contactStay,
  correctHandover,
  correctStay,
  deleteHandoverDraft,
  deleteStayDocument,
  extendStay,
  followUpLine,
  getStay,
  listHandovers,
  listPlacePrep,
  listStayDocuments,
  listStayEvents,
  moveStay,
  planStay,
  reinstateStay,
  renewStayDocument,
  reportReturn,
  rescheduleStay,
  resolveLine,
  saveHandoverDraft,
  updateStayDocument,
} from './api'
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
  StayExtendBody,
  StayMoveBody,
  StayPlanBody,
  StayReinstateBody,
  StayRescheduleBody,
  StayReturnReportBody,
} from './types'

/**
 * Khoá của một lượt nằm dưới `occupancyKeys.all`, nên mọi lệnh ghi cư trú (cả form cũ) cũng làm mới
 * trang lượt. Điều kiện cần chuẩn bị nằm dưới khoá địa điểm.
 */
export const stayKeys = {
  detail: (ws: string, id: string) => [...occupancyKeys.all(ws), 'stay', id] as const,
  events: (ws: string, id: string) => [...occupancyKeys.all(ws), 'stay', id, 'events'] as const,
  handovers: (ws: string, id: string) => [...occupancyKeys.all(ws), 'stay', id, 'handovers'] as const,
  documents: (ws: string, id: string) => [...occupancyKeys.all(ws), 'stay', id, 'documents'] as const,
  prepAll: (ws: string) => ['places', ws, 'prep'] as const,
  prep: (ws: string, placeId: string, all: boolean) => ['places', ws, 'prep', placeId, all] as const,
}

// Đọc

/** Một lượt; `id` trống hoặc sai dạng thì không gọi. */
export function useStay(ws: string, id: string | undefined) {
  return useQuery<Stay, ApiError>({ queryKey: stayKeys.detail(ws, id ?? ''), queryFn: () => getStay(ws, id!), enabled: isId(id) })
}

export function useStayEvents(ws: string, id: string) {
  return useQuery({ queryKey: stayKeys.events(ws, id), queryFn: () => listStayEvents(ws, id) })
}

export function useHandovers(ws: string, id: string) {
  return useQuery({ queryKey: stayKeys.handovers(ws, id), queryFn: () => listHandovers(ws, id) })
}

export function useStayDocuments(ws: string, id: string) {
  return useQuery({ queryKey: stayKeys.documents(ws, id), queryFn: () => listStayDocuments(ws, id) })
}

/** Điều kiện cần chuẩn bị của một địa điểm; `all` là kể cả điều kiện đã xong. */
export function usePlacePrep(ws: string, placeId: string, all = false) {
  return useQuery({ queryKey: stayKeys.prep(ws, placeId, all), queryFn: () => listPlacePrep(ws, placeId, all) })
}

// Ghi

/**
 * Sau một lệnh ghi trên lượt: chính lượt đó, mọi danh sách cư trú, người và chỗ trống (qua
 * `refreshOccupancies`), và điều kiện cần chuẩn bị (trả chỗ có thể đánh dấu phòng). Việc cần làm và
 * tổng quan tự làm mới sau mọi lệnh ghi.
 */
export function refreshStay(queryClient: QueryClient, ws: string, stay: Stay): void {
  queryClient.setQueryData(stayKeys.detail(ws, stay.id), stay)
  refreshOccupancies(queryClient, ws, stay.personId)
  void queryClient.invalidateQueries({ queryKey: stayKeys.prepAll(ws) })
}

function useStayWrite<V>(ws: string, write: (variables: V) => Promise<Stay>) {
  const queryClient = useQueryClient()
  return useMutation<Stay, ApiError, V>({ mutationFn: write, onSuccess: (stay) => refreshStay(queryClient, ws, stay) })
}

type On<B> = { id: string; body: B }

export function usePlanStay(ws: string) {
  return useStayWrite(ws, (body: StayPlanBody) => planStay(ws, body))
}

export function useRescheduleStay(ws: string) {
  return useStayWrite(ws, ({ id, body }: On<StayRescheduleBody>) => rescheduleStay(ws, id, body))
}

export function useExtendStay(ws: string) {
  return useStayWrite(ws, ({ id, body }: On<StayExtendBody>) => extendStay(ws, id, body))
}

export function useContactStay(ws: string) {
  return useStayWrite(ws, ({ id, body }: On<StayContactBody>) => contactStay(ws, id, body))
}

export function useReportReturn(ws: string) {
  return useStayWrite(ws, ({ id, body }: On<StayReturnReportBody>) => reportReturn(ws, id, body))
}

export function useCancelStay(ws: string) {
  return useStayWrite(ws, ({ id, body }: On<StayCancelBody>) => cancelStay(ws, id, body))
}

export function useReinstateStay(ws: string) {
  return useStayWrite(ws, ({ id, body }: On<StayReinstateBody>) => reinstateStay(ws, id, body))
}

/** Chuyển chỗ; kết quả là lượt mới. Lượt cũ đổi ngày cuối nên cũng phải tải lại. */
export function useMoveStay(ws: string) {
  return useStayWrite(ws, ({ id, body }: On<StayMoveBody>) => moveStay(ws, id, body))
}

export function useCorrectStay(ws: string) {
  return useStayWrite(ws, ({ id, body }: On<StayCorrectBody>) => correctStay(ws, id, body))
}

export function useCheckIn(ws: string) {
  return useStayWrite(ws, ({ id, body }: On<CheckInBody>) => checkIn(ws, id, body))
}

export function useCheckOut(ws: string) {
  return useStayWrite(ws, ({ id, body }: On<CheckOutBody>) => checkOut(ws, id, body))
}

/**
 * Nháp không đổi lượt, nhưng đổi cảnh báo "Chờ xác minh trả" và việc cần làm. Nháp mới vào ngay danh sách
 * biên bản, để mở lại form lúc danh sách còn đang tải lại vẫn soạn tiếp đúng nháp (và đúng `version`).
 */
export function useSaveHandoverDraft(ws: string) {
  const queryClient = useQueryClient()
  return useMutation<Handover, ApiError, { id: string; kind: HandoverKind; body: HandoverDraftBody }>({
    mutationFn: ({ id, kind, body }) => saveHandoverDraft(ws, id, kind, body),
    onSuccess: (draft) => {
      queryClient.setQueryData<Handover[]>(stayKeys.handovers(ws, draft.occupancyId), (old) =>
        old ? [...old.filter((h) => !(h.kind === draft.kind && h.status === 'DRAFT')), draft] : old,
      )
      void queryClient.invalidateQueries({ queryKey: occupancyKeys.all(ws) })
    },
  })
}

export function useDeleteHandoverDraft(ws: string) {
  const queryClient = useQueryClient()
  return useMutation<void, ApiError, { id: string; kind: HandoverKind; version: number }>({
    mutationFn: ({ id, kind, version }) => deleteHandoverDraft(ws, id, kind, version),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: occupancyKeys.all(ws) }),
  })
}

export function useCorrectHandover(ws: string) {
  const queryClient = useQueryClient()
  return useMutation<Handover, ApiError, On<HandoverCorrectionBody>>({
    mutationFn: ({ id, body }) => correctHandover(ws, id, body),
    onSuccess: (handover) => void queryClient.invalidateQueries({ queryKey: stayKeys.detail(ws, handover.occupancyId) }),
  })
}

/** Theo dõi một chênh lệch; mục không mang `id` của lượt, nên làm mới mọi biên bản đang mở. */
export function useFollowUpLine(ws: string) {
  const queryClient = useQueryClient()
  return useMutation<HandoverLine, ApiError, On<FollowUpBody>>({
    mutationFn: ({ id, body }) => followUpLine(ws, id, body),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: occupancyKeys.all(ws) }),
  })
}

export function useResolveLine(ws: string) {
  const queryClient = useQueryClient()
  return useMutation<HandoverLine, ApiError, On<ResolveBody>>({
    mutationFn: ({ id, body }) => resolveLine(ws, id, body),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: occupancyKeys.all(ws) }),
  })
}

/** Điều kiện cần chuẩn bị đổi thì nhãn "Cần chuẩn bị" ở chỗ trống và bảng địa điểm cũng đổi. */
function refreshPrep(queryClient: QueryClient, ws: string): void {
  void queryClient.invalidateQueries({ queryKey: stayKeys.prepAll(ws) })
  // Khoá viết thẳng như `refreshOccupancies`, để không import vòng.
  void queryClient.invalidateQueries({ queryKey: ['vacancies', ws] })
  void queryClient.invalidateQueries({ queryKey: ['places', ws, 'filtered'] })
}

export function useAddPrep(ws: string) {
  const queryClient = useQueryClient()
  return useMutation<PlacePrep, ApiError, { placeId: string; body: PlacePrepBody }>({
    mutationFn: ({ placeId, body }) => addPlacePrep(ws, placeId, body),
    onSuccess: () => refreshPrep(queryClient, ws),
  })
}

export function useClearPrep(ws: string) {
  const queryClient = useQueryClient()
  return useMutation<PlacePrep, ApiError, On<PlacePrepClearBody>>({
    mutationFn: ({ id, body }) => clearPlacePrep(ws, id, body),
    onSuccess: () => refreshPrep(queryClient, ws),
  })
}

function useDocumentWrite<V>(ws: string, write: (variables: V) => Promise<StayDocument>) {
  const queryClient = useQueryClient()
  return useMutation<StayDocument, ApiError, V>({
    mutationFn: write,
    onSuccess: (document) => void queryClient.invalidateQueries({ queryKey: stayKeys.documents(ws, document.occupancyId) }),
  })
}

export function useAddDocument(ws: string) {
  return useDocumentWrite(ws, ({ occupancyId, body }: { occupancyId: string; body: StayDocumentBody }) =>
    addStayDocument(ws, occupancyId, body),
  )
}

export function useUpdateDocument(ws: string) {
  return useDocumentWrite(ws, ({ id, body }: On<StayDocumentUpdateBody>) => updateStayDocument(ws, id, body))
}

export function useRenewDocument(ws: string) {
  return useDocumentWrite(ws, ({ id, body }: On<StayDocumentUpdateBody>) => renewStayDocument(ws, id, body))
}

export function useDeleteDocument(ws: string) {
  const queryClient = useQueryClient()
  return useMutation<void, ApiError, StayDocument>({
    mutationFn: (document) => deleteStayDocument(ws, document.id, document.version),
    onSuccess: (_, document) => void queryClient.invalidateQueries({ queryKey: stayKeys.documents(ws, document.occupancyId) }),
  })
}
