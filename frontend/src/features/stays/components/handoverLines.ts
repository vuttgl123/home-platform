import { FOLLOWED_OUTCOMES } from '../labels'
import type { HandoverKind, HandoverLine, HandoverLineInput, LineOutcome } from '../types'
import { optional } from './stayForm'

/** Một người đã chọn trong form (người phụ trách, người xử lý). */
export type PickedPerson = { id: string; fullName: string }

/**
 * Một mục đang soạn của biên bản (spec Đợt 13, H9): theo biên bản nhận (`baselineLineId`), món trong kho
 * (`itemId`) hoặc tên tự do. Số lượng là chữ của ô nhập; kết quả chỉ có ở biên bản trả.
 */
export type LineDraft = {
  key: string
  baselineLineId: string | null
  itemId: string | null
  itemCode: string | null
  label: string
  expectedQty: number | null
  qty: string
  condition: string
  outcome: LineOutcome | null
  note: string
  assignee: PickedPerson | null
  dueOn: string
}

export type LineErrors = Record<string, { label?: string; qty?: string } | undefined>

let lastKey = 0
const nextKey = () => `line-${++lastKey}`

function blank(): Omit<LineDraft, 'key' | 'label' | 'outcome'> {
  return {
    baselineLineId: null,
    itemId: null,
    itemCode: null,
    expectedQty: null,
    qty: '1',
    condition: '',
    note: '',
    assignee: null,
    dueOn: '',
  }
}

/** Mục gõ tên tự do (chìa khóa, thẻ). */
export function freeLine(outcome: LineOutcome | null): LineDraft {
  return { ...blank(), key: nextKey(), label: '', outcome }
}

/** Mục là một món trong kho ở địa điểm. */
export function itemLine(item: { id: string; name: string; code?: string | null }, outcome: LineOutcome | null): LineDraft {
  return { ...blank(), key: nextKey(), itemId: item.id, itemCode: item.code ?? null, label: item.name, outcome }
}

/** Mục của biên bản trả soạn từ một mục của biên bản nhận: số theo biên bản nhận điền sẵn, kết quả "Đủ". */
export function fromBaseline(line: HandoverLine): LineDraft {
  return {
    ...blank(),
    key: nextKey(),
    baselineLineId: line.id,
    itemId: line.itemId ?? null,
    itemCode: line.itemCode ?? null,
    label: line.label,
    expectedQty: line.qty,
    qty: String(line.qty),
    outcome: 'OK',
  }
}

/** Mục của một nháp đã lưu, để soạn tiếp. */
export function fromSaved(line: HandoverLine): LineDraft {
  return {
    key: nextKey(),
    baselineLineId: line.baselineLineId ?? null,
    itemId: line.itemId ?? null,
    itemCode: line.itemCode ?? null,
    label: line.label,
    expectedQty: line.expectedQty ?? null,
    qty: String(line.qty),
    condition: line.condition ?? '',
    outcome: line.outcome ?? null,
    note: line.note ?? '',
    assignee: line.assigneeId ? { id: line.assigneeId, fullName: line.assigneeName ?? '' } : null,
    dueOn: line.dueOn ?? '',
  }
}

/**
 * Mục biên bản trả lúc mở form: nháp đã lưu nếu có; không thì mỗi mục của biên bản nhận một dòng. Mục
 * nhận mà nháp chưa có (biên bản nhận vừa được đính chính) thì thêm vào cuối, vì trả chỗ phải đủ mọi mục.
 */
export function checkOutLines(baseline: HandoverLine[], draft: HandoverLine[] | null): LineDraft[] {
  if (draft == null) return baseline.map(fromBaseline)
  const saved = draft.map(fromSaved)
  const missing = baseline.filter((base) => !saved.some((line) => line.baselineLineId === base.id))
  return [...saved, ...missing.map(fromBaseline)]
}

/** Mục có kết quả cần theo dõi (H10): hiện người xử lý và hạn. */
export function isFollowed(line: Pick<LineDraft, 'outcome'>): boolean {
  return line.outcome != null && FOLLOWED_OUTCOMES.includes(line.outcome)
}

/** Lỗi của từng mục theo `key`: mục tự do cần tên, số lượng là số nguyên 0 – 1.000.000. */
export function lineErrors(lines: LineDraft[]): LineErrors {
  const errors: LineErrors = {}
  for (const line of lines) {
    const qty = line.qty.trim()
    const problem = {
      label: line.baselineLineId == null && line.itemId == null && line.label.trim() === '' ? 'Nhập tên mục' : undefined,
      qty: !/^\d+$/.test(qty) ? 'Nhập số lượng' : Number(qty) > 1_000_000 ? 'Tối đa 1.000.000' : undefined,
    }
    if (problem.label || problem.qty) errors[line.key] = problem
  }
  return errors
}

/**
 * Mục gửi lên: mục theo biên bản nhận chỉ cần `baselineLineId` (tên và món lấy từ biên bản nhận), món trong
 * kho chỉ cần `itemId`; người xử lý và hạn chỉ gửi khi kết quả cần theo dõi.
 */
export function toInput(line: LineDraft, kind: HandoverKind): HandoverLineInput {
  const followed = kind === 'CHECK_OUT' && isFollowed(line)
  const input: HandoverLineInput = { qty: Number(line.qty.trim()) }
  if (line.baselineLineId != null) input.baselineLineId = line.baselineLineId
  else if (line.itemId != null) input.itemId = line.itemId
  else input.label = line.label.trim()
  const condition = optional(line.condition)
  if (condition) input.condition = condition
  if (kind === 'CHECK_OUT' && line.outcome) input.outcome = line.outcome
  const note = optional(line.note)
  if (note) input.note = note
  if (followed && line.assignee) input.assigneeId = line.assignee.id
  if (followed && line.dueOn) input.dueOn = line.dueOn
  return input
}
