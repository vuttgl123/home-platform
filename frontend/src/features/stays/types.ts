import type { Present, RegistrySchemas } from '@/api'
import type { Occupancy } from '@/features/people'

type S = RegistrySchemas

/** Một lượt cư trú (spec Đợt 13): chính là một dòng cư trú, kèm giai đoạn và cảnh báo. */
export type Stay = Occupancy

/** Một dòng nhật ký lượt (H11): `from*` là trước thao tác, `to*` là sau. */
export type StayEvent = Present<S['StayEventResponse'], 'id' | 'kind' | 'placeId' | 'placeName' | 'createdAt' | 'createdBy'>
export type StayEventKind = StayEvent['kind']

/** Một mục của biên bản: món trong kho hoặc tên tự do; kết quả và theo dõi chỉ có ở biên bản trả. */
export type HandoverLine = Present<S['HandoverLineResponse'], 'id' | 'position' | 'label' | 'qty' | 'version'>
export type LineOutcome = NonNullable<HandoverLine['outcome']>

/** Biên bản nhận (`CHECK_IN`) hay trả (`CHECK_OUT`), nháp hay đã xác nhận (H9). */
export type Handover = Omit<
  Present<S['HandoverResponse'], 'id' | 'occupancyId' | 'placeId' | 'placeName' | 'kind' | 'status' | 'noBaseline' | 'version'>,
  'lines'
> & { lines: HandoverLine[] }
export type HandoverKind = Handover['kind']

/** Giấy tờ của một lượt (H12); `replacedBy` là dòng đã gia hạn nó. Tiền cọc là chuỗi số đồng. */
export type StayDocument = Present<S['StayDocumentResponse'], 'id' | 'occupancyId' | 'docType' | 'createdAt' | 'version'>

/** Một điều kiện "Cần chuẩn bị" của địa điểm (H10); `clearedOn` trống là còn mở. */
export type PlacePrep = Present<S['PlacePrepResponse'], 'id' | 'placeId' | 'reason' | 'createdAt' | 'version'>

export type StayPlanBody = S['StayPlanRequest']
export type StayRescheduleBody = S['StayRescheduleRequest']
export type StayExtendBody = S['StayExtendRequest']
export type StayContactBody = S['StayContactRequest']
export type StayReturnReportBody = S['StayReturnReportRequest']
export type StayCancelBody = S['StayCancelRequest']
export type StayReinstateBody = S['StayReinstateRequest']
export type StayMoveBody = S['StayMoveRequest']
export type StayCorrectBody = S['StayCorrectRequest']
export type CheckInBody = S['CheckInRequest']
export type CheckOutBody = S['CheckOutRequest']
export type HandoverLineInput = S['HandoverLineInput']
export type HandoverDraftBody = S['HandoverDraftRequest']
export type HandoverCorrectionBody = S['HandoverCorrectionRequest']
export type FollowUpBody = S['FollowUpRequest']
export type ResolveBody = S['ResolveRequest']
export type StayDocumentBody = S['StayDocumentRequest']
export type StayDocumentUpdateBody = S['StayDocumentUpdateRequest']
export type PlacePrepBody = S['PlacePrepRequest']
export type PlacePrepClearBody = S['PlacePrepClearRequest']
