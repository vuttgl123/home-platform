import type { Condition, Label } from './api'

export type ObservationDraft = {
  itemId?: string
  itemName?: string
  code?: string
  label: Label | null
  scanned: boolean
  condition: Condition
  fields: { name?: string; quantity?: string; note?: string }
  previousId?: string
  attempt: { input: string; id: string } | null
}

export function observationDraftKey(user: string, workspace: string, inventory: string, room: string) {
  return `hp.inventory-draft.v1.${user}.${workspace}.${inventory}.${room}`
}

export function readObservationDraft(key: string | null): ObservationDraft | undefined {
  if (!key) return undefined
  try {
    const data = JSON.parse(localStorage.getItem(key) ?? 'null') as ObservationDraft | null
    if (data && ['OK', 'DAMAGED', 'NOT_FOUND', 'UNVERIFIED'].includes(data.condition) && data.fields) return data
  } catch {
    return undefined
  }
}

export function writeObservationDraft(key: string | null, draft?: ObservationDraft) {
  if (!key) return false
  try {
    if (draft) localStorage.setItem(key, JSON.stringify(draft))
    else localStorage.removeItem(key)
    return true
  } catch {
    return false
  }
}
