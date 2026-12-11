import type { Handover, HandoverDraftBody, HandoverKind, Stay } from '../types'

export type HandoverDialogProps = { ws: string; stay: Stay; open: boolean; onOpenChange: (open: boolean) => void }

/** Biên bản của lượt theo loại và tình trạng. */
export type HandoverParts = {
  draft: (kind: HandoverKind) => Handover | null
  confirmed: (kind: HandoverKind) => Handover | null
}

/** Tách các biên bản của lượt: tối đa một nháp và một bản đã xác nhận cho mỗi loại (H9). */
export function handoverParts(handovers: Handover[]): HandoverParts {
  const find = (kind: HandoverKind, status: Handover['status']) =>
    handovers.find((handover) => handover.kind === kind && handover.status === status) ?? null
  return { draft: (kind) => find(kind, 'DRAFT'), confirmed: (kind) => find(kind, 'CONFIRMED') }
}

/** Thân lệnh lưu nháp: ghi đè nháp đang có theo `version` của nó, chưa có thì tạo mới. */
export function draftHeader(draft: Handover | null, fields: Omit<HandoverDraftBody, 'version'>): HandoverDraftBody {
  return draft ? { version: draft.version, ...fields } : fields
}
