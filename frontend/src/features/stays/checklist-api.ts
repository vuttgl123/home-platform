import { registry, unwrap, workspaceHeaders } from '@/api'
import { useQuery } from '@tanstack/react-query'

export type ChecklistOutcome = 'TODO' | 'PASS' | 'FAIL'
export type ChecklistRule = { label: string; required: boolean }
export type RoomChecklistTemplate = { version: number; rules: ChecklistRule[] }
export type ChecklistAnswer = { position: number; outcome: ChecklistOutcome; note?: string | null }
export type StayChecklist = { version: number; templateVersion: number; placeTypeId: string;
  steps: (ChecklistRule & ChecklistAnswer & { prepId?: string | null })[] }

export const stayChecklistKey = (ws: string, id: string) => ['stay-readiness-checklist', ws, id] as const
export const roomChecklistKey = (ws: string, id: string) => ['room-checklist-template', ws, id] as const

function at(ws: string, id: string) {
  return { header: workspaceHeaders(ws), path: { id } }
}

export function useStayChecklist(ws: string, id: string, enabled = true) {
  return useQuery({ queryKey: stayChecklistKey(ws, id), enabled, meta: { refreshAfterWrites: true },
    queryFn: async () => await unwrap(registry.GET('/occupancies/{id}/readiness-checklist', { params: at(ws, id) })) as StayChecklist })
}

export function useRoomChecklistTemplate(ws: string, typeId: string, enabled: boolean) {
  return useQuery({ queryKey: roomChecklistKey(ws, typeId), enabled, meta: { refreshAfterWrites: true },
    queryFn: async () => await unwrap(registry.GET('/place-types/{id}/handover-checklist', { params: at(ws, typeId) })) as RoomChecklistTemplate })
}

export async function saveRoomChecklist(ws: string, typeId: string, body: RoomChecklistTemplate) {
  return await unwrap(registry.PUT('/place-types/{id}/handover-checklist', { params: at(ws, typeId), body })) as RoomChecklistTemplate
}

export async function saveStayChecklist(ws: string, id: string, body: { version: number; templateVersion: number; answers: ChecklistAnswer[] }) {
  return await unwrap(registry.PUT('/occupancies/{id}/readiness-checklist', { params: at(ws, id),
    body: { ...body, answers: body.answers.map((answer) => ({ ...answer, note: answer.note ?? undefined })) },
  })) as StayChecklist
}

export async function openChecklistIssue(ws: string, id: string, position: number) {
  return await unwrap(registry.POST('/occupancies/{id}/readiness-checklist/{position}/issue', {
    params: { header: workspaceHeaders(ws), path: { id, position } },
  })) as StayChecklist
}
