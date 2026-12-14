import { registry, unwrap, workspaceHeaders, type CursorPage, type Present, type RegistrySchemas } from '@/api'

export type WorkStatus = 'OPEN' | 'IN_PROGRESS' | 'VERIFY' | 'DONE' | 'NOT_APPLICABLE'
export type WorkRole = 'ANY' | 'ASSIGNEE' | 'PROPOSED' | 'COORDINATOR'
export type WorkFocus = 'BLOCKING' | 'OVERDUE' | 'PENDING' | 'UNASSIGNED'
export type SubjectType = 'ITEM' | 'PLACE' | 'PERSON' | 'STAY'
export type WorkAction = 'START' | 'NOTE' | 'ASSIGN' | 'OFFER' | 'ACCEPT' | 'RESCHEDULE' | 'SNOOZE' | 'BLOCK' | 'SUBMIT' | 'COMPLETE' | 'DISMISS' | 'REOPEN'

type Work = Present<RegistrySchemas['WorkItem'], 'id' | 'title' | 'subjectId' | 'expectedResult' | 'dueOn' | 'version'> & {
  subjectType: SubjectType
  status: WorkStatus
}
export type WorkView = Omit<RegistrySchemas['WorkView'], 'work'> & { work: Work }
export type WorkEvent = Present<RegistrySchemas['WorkEvent'], 'id' | 'action' | 'reason' | 'createdAt'>
export type WorkCreate = {
  title: string; subjectType: SubjectType; subjectId: string; expectedResult: string; assigneeId: string;
  coordinatorId?: string; dueOn: string; repeatDays?: number; cycleDays?: number
}
export type WorkChange = {
  action: WorkAction; version: number; reason: string; nextStep?: string; actorId?: string; assigneeId?: string;
  dueOn?: string; remindOn?: string; observedOn?: string; placeId?: string; prepId?: string; relinquish?: boolean
}

export type WorkFilter = {
  status?: WorkStatus; includeClosed?: boolean; closedOnly?: boolean; attention?: boolean;
  personId?: string; placeId?: string; source?: string; q?: string; shiftOn?: string; role?: WorkRole; focus?: WorkFocus
}
export type Responsibility = Present<RegistrySchemas['Responsibility'], 'placeId' | 'name' | 'coordinatorId' | 'coordinatorName'>

export async function listWork(ws: string, filter: WorkFilter, cursor?: string): Promise<CursorPage<WorkView & { id: string }>> {
  const page = await unwrap(registry.GET('/work-items', { params: { header: workspaceHeaders(ws), query: { ...filter, cursor } } })) as CursorPage<WorkView>
  return { ...page, items: page.items.map((row) => ({ ...row, id: row.work.id })) }
}

export async function getWorkSummary(ws: string, placeId?: string) {
  return await unwrap(registry.GET('/work-items/summary', { params: { header: workspaceHeaders(ws), query: { placeId } } }))
}

export async function getWork(ws: string, id: string): Promise<WorkView> {
  return await unwrap(registry.GET('/work-items/{id}', { params: { header: workspaceHeaders(ws), path: { id } } })) as WorkView
}

export async function workHistory(ws: string, id: string): Promise<WorkEvent[]> {
  return await unwrap(registry.GET('/work-items/{id}/events', { params: { header: workspaceHeaders(ws), path: { id } } })) as WorkEvent[]
}

export async function createWork(ws: string, body: WorkCreate): Promise<WorkView> {
  return await unwrap(registry.POST('/work-items', { params: { header: workspaceHeaders(ws) }, body })) as WorkView
}

export async function changeWork(ws: string, id: string, body: WorkChange): Promise<WorkView> {
  return await unwrap(registry.POST('/work-items/{id}/actions', { params: { header: workspaceHeaders(ws), path: { id } }, body })) as WorkView
}

export async function listResponsibilities(ws: string): Promise<Responsibility[]> {
  return await unwrap(registry.GET('/work-items/responsibilities', { params: { header: workspaceHeaders(ws) } })) as Responsibility[]
}

export async function assignResponsibility(ws: string, placeId: string, body: { coordinatorId: string; assigneeId?: string }): Promise<Responsibility[]> {
  return await unwrap(registry.PUT('/work-items/responsibilities/{placeId}', { params: { header: workspaceHeaders(ws), path: { placeId } }, body })) as Responsibility[]
}
