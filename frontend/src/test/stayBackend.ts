import { http, HttpResponse } from 'msw'

import type { ItemDetail } from '@/features/items'
import type { Occupancy, StayWarning } from '@/features/people'
import type { Handover, HandoverLine, PlacePrep, StayDocument, StayEvent } from '@/features/stays'

import {
  handover as handoverFixture,
  handoverLine as handoverLineFixture,
  itemDetail,
  occupancy as occupancyFixture,
  page,
  placePrep as prepFixture,
  problem,
  stayDocument as documentFixture,
  stayEvent as eventFixture,
} from './fixtures'
import { server } from './server'

/** Một request ghi mà backend giả đã nhận. */
export type StayWrite = { method: string; path: string; body: unknown }

/** Một mục gửi lên trong biên bản (nhận, trả, nháp). */
type LineInput = {
  baselineLineId?: string
  itemId?: string
  label?: string
  qty?: number
  condition?: string
  outcome?: NonNullable<HandoverLine['outcome']>
  note?: string
  assigneeId?: string
  dueOn?: string
}

/** Kết quả mở theo dõi chênh lệch (H10). */
const FOLLOWED: string[] = ['MISSING', 'DAMAGED', 'UNVERIFIED']

/** Ngày `YYYY-MM-DD` cộng `days` ngày (theo lịch). */
function plusDays(date: string, days: number): string {
  const [year, month, day] = date.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1, day + days)).toISOString().slice(0, 10)
}

/**
 * Backend giả của lượt cư trú (spec Đợt 13), có trạng thái, đủ luật cho test giao diện: trạng thái và
 * cảnh báo tính theo `today` như backend (H5, H6), nhật ký cũ nhất trước; xếp chỗ, dời lịch, gia hạn,
 * khôi phục, chuyển chỗ kiểm sức chứa theo H4 và H7 (409 `PLACE_NOT_FOR_STAYS`, `OVER_CAPACITY` kèm
 * `peak`, `fullRanges`); `version` được kiểm tra. Nhận và trả chỗ xác nhận biên bản (H9): nhận chỗ 409
 * `PLACE_NOT_READY` khi địa điểm còn điều kiện cần chuẩn bị, trả chỗ 400 khi thiếu mục của biên bản nhận;
 * nháp, theo dõi, xử lý chênh lệch và đính chính biên bản như backend (H9, H10).
 *
 * @param options.today ngày "hôm nay" của backend, `YYYY-MM-DD`
 * @param options.capacities sức chứa theo `id` địa điểm; không có là chưa đặt
 * @param options.names tên người và địa điểm theo `id`, cho lượt mới
 */
export function mockStayBackend(options: {
  today?: string
  capacities?: Record<string, number | null>
  names?: Record<string, string>
  stays?: Partial<Occupancy>[]
  /** Nhật ký; API không trả `occupancyId` vì đọc theo từng lượt, nên seed ghi kèm nó. */
  events?: (Partial<StayEvent> & { occupancyId: string })[]
  handovers?: Partial<Handover>[]
  documents?: Partial<StayDocument>[]
  preps?: Partial<PlacePrep>[]
  /** Món đang ở các địa điểm, cho ô "Thêm món ở địa điểm" của biên bản. */
  items?: Partial<ItemDetail>[]
}) {
  const today = options.today ?? '2026-11-16'
  const stays = new Map<string, Occupancy>()
  for (const seed of options.stays ?? []) {
    const full = occupancyFixture(seed)
    stays.set(full.id, full)
  }
  const events = (options.events ?? []).map(({ occupancyId, ...seed }) => ({ occupancyId, event: eventFixture(seed) }))
  const handovers = (options.handovers ?? []).map(handoverFixture)
  const documents = (options.documents ?? []).map(documentFixture)
  const preps = (options.preps ?? []).map(prepFixture)
  const writes: StayWrite[] = []
  /** Các lần đọc điều kiện cần chuẩn bị (đường dẫn kèm query), để test biết danh sách đã tải. */
  const requests: string[] = []
  let nextId = 8000

  /** Các trường của giấy tờ từ thân request; trường trống là `null`. */
  const documentFields = (body: Record<string, unknown>): Partial<StayDocument> => ({
    docType: body.docType as string,
    refNo: text(body.refNo),
    validFrom: text(body.validFrom),
    validUntil: text(body.validUntil),
    deposit: text(body.deposit),
    note: text(body.note),
  })

  const hasDraftCheckOut = (id: string) => handovers.some((h) => h.occupancyId === id && h.kind === 'CHECK_OUT' && h.status === 'DRAFT')

  function view(o: Occupancy): Occupancy {
    const warnings: StayWarning[] = []
    if (o.stage === 'PLANNED' && o.plannedStartDate != null && o.plannedStartDate < today) warnings.push('OVERDUE_ARRIVAL')
    if (o.stage === 'PLANNED' && o.plannedEndDate != null && o.plannedEndDate < today) warnings.push('ARRIVAL_LAPSED')
    if (o.stage === 'ACTIVE' && o.endDate != null && o.endDate < today) warnings.push('OVERDUE_RETURN')
    if (o.stage === 'ACTIVE' && (o.returnReportedAt != null || hasDraftCheckOut(o.id))) warnings.push('RETURN_PENDING')
    if ((o.stage === 'PLANNED' || o.stage === 'ACTIVE') && o.reviewOn != null && o.reviewOn <= today) warnings.push('REVIEW_DUE')
    const status: Occupancy['status'] =
      o.stage === 'PLANNED'
        ? 'UPCOMING'
        : o.stage === 'ACTIVE'
          ? 'CURRENT'
          : o.stage === 'CANCELLED'
            ? 'CANCELLED'
            : o.startDate > today
              ? 'UPCOMING'
              : o.endDate != null && o.endDate < today
                ? 'PAST'
                : 'CURRENT'
    return { ...o, status, warnings }
  }

  const notFound = (kind: string, id: string) => HttpResponse.json(problem(404, `${kind} ${id} not found`), { status: 404 })
  const conflict = (detail: string, code: string, extra: object = {}) =>
    HttpResponse.json({ ...problem(409, detail), code, ...extra }, { status: 409 })

  /** Giữ chỗ ngày `day` (H4): mọi giai đoạn trừ đã hủy; lượt đã nhận quá hạn trả giữ chỗ không giới hạn. */
  const holds = (o: Occupancy, day: string) =>
    o.stage !== 'CANCELLED' &&
    o.startDate <= day &&
    (o.endDate == null || o.endDate >= day || (o.stage === 'ACTIVE' && o.endDate < today))

  /** Đỉnh và các khoảng đã đầy của `placeId` trong khoảng ngày, không tính lượt `excludeId`. */
  function capacityCheck(placeId: string, from: string, to: string | null, excludeId?: string) {
    const capacity = options.capacities?.[placeId] ?? null
    const last = to ?? plusDays(from, 60)
    let peak = 0
    let peakDate: string | null = null
    const fullRanges: { from: string; to: string }[] = []
    for (let day = from; day <= last; day = plusDays(day, 1)) {
      const people = new Set(
        [...stays.values()].filter((o) => o.placeId === placeId && o.id !== excludeId && holds(o, day)).map((o) => o.personId),
      )
      if (people.size > peak) {
        peak = people.size
        peakDate = day
      }
      if (capacity != null && people.size >= capacity) {
        const open = fullRanges.at(-1)
        if (open && plusDays(open.to, 1) === day) open.to = day
        else fullRanges.push({ from: day, to: day })
      }
    }
    return { capacity, peak, peakDate, fullRanges }
  }

  /** H7: sức chứa 0 thì chặn; đã đầy mà chưa có lý do thì 409 kèm đỉnh và các ngày đầy. */
  function gate(placeId: string, from: string, to: string | null, overCapacityReason: unknown, excludeId?: string) {
    const check = capacityCheck(placeId, from, to, excludeId)
    if (check.capacity === 0) return conflict(`Place ${placeId} does not take stays`, 'PLACE_NOT_FOR_STAYS')
    if (check.capacity != null && check.peak + 1 > check.capacity && !overCapacityReason) {
      return conflict(`Place ${placeId} is full`, 'OVER_CAPACITY', { peak: check.peak, fullRanges: check.fullRanges })
    }
    return null
  }

  async function record(request: Request) {
    const body = (await request.json()) as Record<string, unknown>
    writes.push({ method: request.method, path: new URL(request.url).pathname.replace('/api/registry', ''), body })
    return body
  }

  function log(occupancyId: string, kind: StayEvent['kind'], change: Partial<StayEvent>) {
    const id = String(events.length + 1)
    const placeId = stays.get(occupancyId)?.placeId ?? ''
    events.push({ occupancyId, event: eventFixture({ id, kind, placeId, placeName: options.names?.[placeId] ?? placeId, ...change }) })
  }

  /**
   * Một lệnh đổi lượt `id`: kiểm `version` và giai đoạn, rồi `apply` trả lượt mới (hoặc một response lỗi).
   * @param stages các giai đoạn được làm thao tác này
   */
  function change(
    path: string,
    stages: Occupancy['stage'][],
    apply: (stay: Occupancy, body: Record<string, unknown>) => Occupancy | Response,
  ) {
    return http.post(`/api/registry/occupancies/:id/${path}`, async ({ request, params }) => {
      const body = await record(request)
      const stay = stays.get(params.id as string)
      if (!stay) return notFound('Occupancy', params.id as string)
      if (body.version !== stay.version) return conflict(`Occupancy ${stay.id} was changed by someone else`, 'VERSION_CONFLICT')
      if (!stages.includes(stay.stage)) return conflict(`Occupancy ${stay.id} is ${stay.stage}`, 'STAGE')
      const result = apply(stay, body)
      if (result instanceof Response) return result
      const saved = { ...result, version: stay.version + 1 }
      stays.set(saved.id, saved)
      return HttpResponse.json(view(saved))
    })
  }

  const text = (value: unknown) => (typeof value === 'string' && value !== '' ? value : null)
  /** `/occupancies/timeline` cũng khớp `/occupancies/:id`: id không phải số thì để handler khác trả lời. */
  const isId = (id: unknown): id is string => typeof id === 'string' && /^-?\d+$/.test(id)

  server.use(
    http.get('/api/registry/occupancies/:id', ({ params }) => {
      if (!isId(params.id)) return
      const stay = stays.get(params.id)
      return stay ? HttpResponse.json(view(stay)) : notFound('Occupancy', params.id)
    }),
    http.get('/api/registry/occupancies/:id/events', ({ params }) =>
      HttpResponse.json(
        events
          .filter((e) => e.occupancyId === params.id)
          .map((e) => e.event)
          .sort((a, b) => Number(a.id) - Number(b.id)),
      ),
    ),
    http.get('/api/registry/occupancies/:id/handovers', ({ params }) =>
      HttpResponse.json(handovers.filter((h) => h.occupancyId === params.id)),
    ),
    http.get('/api/registry/occupancies/:id/documents', ({ params }) =>
      HttpResponse.json(documents.filter((d) => d.occupancyId === params.id)),
    ),
    http.get('/api/registry/places/:id/capacity-check', ({ params, request }) => {
      const query = new URL(request.url).searchParams
      return HttpResponse.json(
        capacityCheck(params.id as string, query.get('startDate')!, query.get('endDate'), query.get('excludeOccupancyId') ?? undefined),
      )
    }),
    http.post('/api/registry/occupancies/plan', async ({ request }) => {
      const body = await record(request)
      const placeId = body.placeId as string
      const start = body.plannedStartDate as string
      const end = text(body.plannedEndDate)
      const refused = gate(placeId, start, end, body.overCapacityReason)
      if (refused) return refused
      const created = occupancyFixture({
        id: String(nextId++),
        placeId,
        placeName: options.names?.[placeId] ?? placeId,
        personId: body.personId as string,
        personFullName: options.names?.[body.personId as string] ?? `Người ${body.personId}`,
        relation: body.relation as Occupancy['relation'],
        stage: 'PLANNED',
        startDate: start,
        endDate: end,
        plannedStartDate: start,
        plannedEndDate: end,
        previousId: text(body.previousId),
        note: text(body.note),
      })
      stays.set(created.id, created)
      log(created.id, 'PLANNED', { toStart: start, toEnd: end, detail: body.overCapacityReason ? { overCapacityReason: body.overCapacityReason } : null })
      return HttpResponse.json(view(created), { status: 201 })
    }),
    change('reschedule', ['PLANNED'], (stay, body) => {
      const placeId = text(body.placeId) ?? stay.placeId
      const start = body.plannedStartDate as string
      const end = text(body.plannedEndDate)
      const refused = gate(placeId, start, end, body.overCapacityReason, stay.id)
      if (refused) return refused
      log(stay.id, 'RESCHEDULED', { fromStart: stay.startDate, fromEnd: stay.endDate, toStart: start, toEnd: end, reason: text(body.reason) })
      return { ...stay, placeId, placeName: options.names?.[placeId] ?? stay.placeName, startDate: start, endDate: end, plannedStartDate: start, plannedEndDate: end }
    }),
    change('extend', ['ACTIVE'], (stay, body) => {
      const end = text(body.plannedEndDate)
      // Chỉ kiểm phần thời gian tăng thêm (H7).
      const added = stay.endDate == null ? null : end == null ? plusDays(stay.endDate, 1) : end > stay.endDate ? plusDays(stay.endDate, 1) : null
      const refused = added && gate(stay.placeId, added, end, body.overCapacityReason, stay.id)
      if (refused) return refused
      log(stay.id, 'EXTENDED', { fromEnd: stay.endDate, toEnd: end, reason: text(body.reason) })
      return { ...stay, endDate: end, plannedEndDate: end }
    }),
    change('contact', ['PLANNED', 'ACTIVE'], (stay, body) => {
      log(stay.id, 'CONTACT', { reason: text(body.note), reviewOn: text(body.reviewOn) })
      return { ...stay, reviewOn: text(body.reviewOn) }
    }),
    change('report-return', ['ACTIVE'], (stay, body) => {
      log(stay.id, 'RETURN_REPORTED', { reason: text(body.note) })
      return { ...stay, returnReportedAt: `${today}T03:00:00Z`, returnNote: text(body.note) }
    }),
    change('cancel', ['PLANNED'], (stay, body) => {
      log(stay.id, 'CANCELLED', { reason: text(body.reason) })
      return { ...stay, stage: 'CANCELLED' }
    }),
    change('reinstate', ['CANCELLED'], (stay, body) => {
      const refused = gate(stay.placeId, stay.startDate, stay.endDate, body.overCapacityReason, stay.id)
      if (refused) return refused
      log(stay.id, 'REINSTATED', { reason: text(body.reason) })
      return { ...stay, stage: 'PLANNED' }
    }),
    change('correct', ['ACTIVE', 'ENDED'], (stay, body) => {
      const start = text(body.startDate) ?? stay.startDate
      const end = stay.stage === 'ENDED' ? (text(body.endDate) ?? stay.endDate) : stay.endDate
      log(stay.id, 'CORRECTED', { fromStart: stay.startDate, fromEnd: stay.endDate, toStart: start, toEnd: end, reason: text(body.reason) })
      return { ...stay, startDate: start, endDate: end }
    }),
    http.post('/api/registry/occupancies/:id/move', async ({ request, params }) => {
      const body = await record(request)
      const stay = stays.get(params.id as string)
      if (!stay) return notFound('Occupancy', params.id as string)
      if (body.version !== stay.version) return conflict(`Occupancy ${stay.id} was changed by someone else`, 'VERSION_CONFLICT')
      const placeId = body.placeId as string
      const start = body.plannedStartDate as string
      const end = text(body.plannedEndDate)
      const refused = gate(placeId, start, end, body.overCapacityReason)
      if (refused) return refused
      const created = occupancyFixture({
        ...stay,
        id: String(nextId++),
        placeId,
        placeName: options.names?.[placeId] ?? placeId,
        stage: 'PLANNED',
        startDate: start,
        endDate: end,
        plannedStartDate: start,
        plannedEndDate: end,
        previousId: stay.id,
        nextId: null,
        version: 1,
      })
      const leaveOn = body.leaveOn as string
      stays.set(created.id, created)
      stays.set(stay.id, { ...stay, endDate: leaveOn, plannedEndDate: leaveOn, nextId: created.id, version: stay.version + 1 })
      log(created.id, 'PLANNED', { toStart: start, toEnd: end, reason: text(body.reason) })
      log(stay.id, 'MOVE_PLANNED', { fromEnd: stay.endDate, toEnd: leaveOn, reason: text(body.reason) })
      return HttpResponse.json(view(created), { status: 201 })
    }),
    http.get('/api/registry/items', ({ request }) => {
      const placeId = new URL(request.url).searchParams.get('placeId')
      return HttpResponse.json(page((options.items ?? []).map(itemDetail).filter((item) => item.placeId === placeId)))
    }),
    http.get('/api/registry/places/:id/prep', ({ params, request }) => {
      const url = new URL(request.url)
      requests.push(`${url.pathname.replace('/api/registry', '')}${url.search}`)
      const all = url.searchParams.get('all') === 'true'
      return HttpResponse.json(preps.filter((p) => p.placeId === params.id && (all || p.clearedOn == null)))
    }),
    http.post('/api/registry/places/:id/prep', async ({ request, params }) => {
      const body = await record(request)
      const assigneeId = text(body.assigneeId)
      const created = prepFixture({
        id: String(nextId++),
        placeId: params.id as string,
        reason: body.reason as string,
        dueOn: text(body.dueOn),
        assigneeId,
        assigneeName: assigneeId && (options.names?.[assigneeId] ?? `Người ${assigneeId}`),
        createdAt: `${today}T03:00:00Z`,
      })
      preps.push(created)
      return HttpResponse.json(created, { status: 201 })
    }),
    http.post('/api/registry/place-preps/:id/clear', async ({ request, params }) => {
      const body = await record(request)
      const index = preps.findIndex((p) => p.id === params.id)
      if (index < 0) return notFound('Place prep', params.id as string)
      const prep = preps[index]
      if (prep.version !== body.version) return conflict(`Place prep ${prep.id} was changed by someone else`, 'VERSION_CONFLICT')
      if (prep.clearedOn != null) return conflict(`Place prep ${prep.id} is already cleared`, 'CLEARED')
      const clearedById = text(body.clearedById)
      const cleared = {
        ...prep,
        clearedOn: body.clearedOn as string,
        clearNote: text(body.note),
        clearedById,
        clearedByName: clearedById && (options.names?.[clearedById] ?? `Người ${clearedById}`),
        clearedAt: `${today}T03:00:00Z`,
        version: prep.version + 1,
      }
      preps[index] = cleared
      return HttpResponse.json(cleared)
    }),
    http.post('/api/registry/occupancies/:id/documents', async ({ request, params }) => {
      const body = await record(request)
      const created = documentFixture({ ...documentFields(body), id: String(nextId++), occupancyId: params.id as string })
      documents.push(created)
      return HttpResponse.json(created, { status: 201 })
    }),
    http.put('/api/registry/stay-documents/:id', async ({ request, params }) => {
      const body = await record(request)
      const index = documents.findIndex((d) => d.id === params.id)
      if (index < 0) return notFound('Stay document', params.id as string)
      if (documents[index].version !== body.version) return conflict('Stay document was changed by someone else', 'VERSION_CONFLICT')
      documents[index] = { ...documents[index], ...documentFields(body), version: documents[index].version + 1 }
      return HttpResponse.json(documents[index])
    }),
    http.post('/api/registry/stay-documents/:id/renew', async ({ request, params }) => {
      const body = await record(request)
      const index = documents.findIndex((d) => d.id === params.id)
      if (index < 0) return notFound('Stay document', params.id as string)
      const old = documents[index]
      if (old.version !== body.version) return conflict('Stay document was changed by someone else', 'VERSION_CONFLICT')
      if (old.replacedBy != null) return conflict(`Stay document ${old.id} is already renewed`, 'RENEWED')
      const created = documentFixture({ ...documentFields(body), id: String(nextId++), occupancyId: old.occupancyId })
      documents[index] = { ...old, replacedBy: created.id, version: old.version + 1 }
      documents.push(created)
      return HttpResponse.json(created, { status: 201 })
    }),
    http.delete('/api/registry/stay-documents/:id', ({ request, params }) => {
      const url = new URL(request.url)
      writes.push({ method: 'DELETE', path: url.pathname.replace('/api/registry', ''), body: null })
      const index = documents.findIndex((d) => d.id === params.id)
      if (index < 0) return notFound('Stay document', params.id as string)
      if (String(documents[index].version) !== url.searchParams.get('version')) {
        return conflict('Stay document was changed by someone else', 'VERSION_CONFLICT')
      }
      const [removed] = documents.splice(index, 1)
      // Xoá một dòng gia hạn thì dòng nó đã thay lại thành hiện hành (như backend).
      for (const [i, d] of documents.entries()) if (d.replacedBy === removed.id) documents[i] = { ...d, replacedBy: null }
      return new HttpResponse(null, { status: 204 })
    }),
    change('check-in', ['PLANNED'], (stay, body) => {
      if (preps.some((p) => p.placeId === stay.placeId && p.clearedOn == null)) {
        return conflict(`Place ${stay.placeId} needs preparing first`, 'PLACE_NOT_READY')
      }
      const handedOn = body.handedOn as string
      // Đến sớm hơn lịch thì kiểm các ngày thêm vào (H7).
      const early = stay.plannedStartDate != null && handedOn < stay.plannedStartDate
      const refused = early && gate(stay.placeId, handedOn, plusDays(stay.plannedStartDate!, -1), body.overCapacityReason, stay.id)
      if (refused) return refused
      const saved = confirmHandover(stay, 'CHECK_IN', body, [])
      log(stay.id, 'CHECKED_IN', { toStart: handedOn, handoverId: saved.id })
      return { ...stay, stage: 'ACTIVE', startDate: handedOn }
    }),
    change('check-out', ['ACTIVE', 'RECORDED'], (stay, body) => {
      const baseline = confirmed(stay.id, 'CHECK_IN')?.lines ?? []
      const inputs = (body.lines as LineInput[] | undefined) ?? []
      if (!baseline.every((base) => inputs.some((input) => input.baselineLineId === base.id))) {
        return HttpResponse.json(problem(400, 'every check-in line must be accounted for'), { status: 400 })
      }
      const saved = confirmHandover(stay, 'CHECK_OUT', body, baseline)
      const prep = body.prep as { reason: string; dueOn?: string; assigneeId?: string } | undefined
      if (prep) preps.push(prepFixture({ id: String(nextId++), placeId: stay.placeId, reason: prep.reason, dueOn: prep.dueOn ?? null }))
      log(stay.id, 'CHECKED_OUT', { fromEnd: stay.endDate, toEnd: body.lastDay as string, handoverId: saved.id })
      return { ...stay, stage: 'ENDED', endDate: body.lastDay as string }
    }),
    http.put('/api/registry/occupancies/:id/handovers/:kind/draft', async ({ request, params }) => {
      const body = await record(request)
      const stay = stays.get(params.id as string)
      if (!stay) return notFound('Occupancy', params.id as string)
      const kind = params.kind as Handover['kind']
      const index = handovers.findIndex((h) => h.occupancyId === stay.id && h.kind === kind && h.status === 'DRAFT')
      const existing = index >= 0 ? handovers[index] : null
      if ((existing == null) !== (body.version == null) || (existing != null && existing.version !== body.version)) {
        return conflict('Handover draft was changed by someone else', 'VERSION_CONFLICT')
      }
      const baseline = kind === 'CHECK_OUT' ? (confirmed(stay.id, 'CHECK_IN')?.lines ?? []) : []
      const draft = handoverFixture({
        ...header(stay, kind, body),
        id: existing?.id ?? String(nextId++),
        status: 'DRAFT',
        confirmedAt: null,
        confirmedBy: null,
        version: (existing?.version ?? 0) + 1,
        lines: buildLines(kind, (body.lines as LineInput[] | undefined) ?? [], baseline, false),
      })
      if (existing) handovers[index] = draft
      else handovers.push(draft)
      return HttpResponse.json(draft)
    }),
    http.delete('/api/registry/occupancies/:id/handovers/:kind/draft', ({ request, params }) => {
      writes.push({ method: 'DELETE', path: new URL(request.url).pathname.replace('/api/registry', ''), body: null })
      const index = handovers.findIndex((h) => h.occupancyId === params.id && h.kind === params.kind && h.status === 'DRAFT')
      if (index < 0) return notFound('Handover draft', params.kind as string)
      handovers.splice(index, 1)
      return new HttpResponse(null, { status: 204 })
    }),
    http.put('/api/registry/handover-lines/:id/follow-up', async ({ request, params }) => {
      const body = await record(request)
      return updateLine(params.id as string, body, (line) => ({
        ...line,
        assigneeId: text(body.assigneeId),
        assigneeName: text(body.assigneeId) && (options.names?.[body.assigneeId as string] ?? `Người ${body.assigneeId}`),
        dueOn: text(body.dueOn),
        followNote: text(body.note),
      }))
    }),
    http.post('/api/registry/handover-lines/:id/resolve', async ({ request, params }) => {
      const body = await record(request)
      return updateLine(params.id as string, body, (line) => ({
        ...line,
        followStatus: 'RESOLVED',
        resolution: body.resolution as string,
        resolvedOn: body.resolvedOn as string,
        resolvedById: text(body.resolvedById),
        resolvedByName: text(body.resolvedById) && (options.names?.[body.resolvedById as string] ?? `Người ${body.resolvedById}`),
        resolvedAt: `${today}T03:00:00Z`,
      }))
    }),
    http.post('/api/registry/handovers/:id/correct', async ({ request, params }) => {
      const body = await record(request)
      const index = handovers.findIndex((h) => h.id === params.id)
      if (index < 0) return notFound('Handover', params.id as string)
      const current = handovers[index]
      if (current.version !== body.version) return conflict(`Handover ${current.id} was changed by someone else`, 'VERSION_CONFLICT')
      // Trường trống là giữ nguyên (như backend).
      const keep = <T,>(value: unknown, old: T) => (value == null || value === '' ? old : (value as T))
      const changes = (body.lines as (LineInput & { id?: string })[] | undefined) ?? []
      const corrected = {
        ...current,
        handedOn: keep(body.handedOn, current.handedOn),
        handedTime: keep(body.handedTime, current.handedTime),
        staffId: keep(body.staffId, current.staffId),
        counterpart: keep(body.counterpart, current.counterpart),
        note: keep(body.note, current.note),
        dissent: keep(body.dissent, current.dissent),
        version: current.version + 1,
        lines: current.lines.map((line) => {
          const change = changes.find((c) => c.id === line.id)
          if (!change) return line
          const outcome = keep(change.outcome, line.outcome)
          const opens = outcome != null && FOLLOWED.includes(outcome)
          return {
            ...line,
            qty: keep(change.qty, line.qty),
            condition: keep(change.condition, line.condition),
            note: keep(change.note, line.note),
            outcome,
            followStatus: opens ? (line.followStatus ?? 'OPEN') : line.followStatus === 'OPEN' ? null : line.followStatus,
            version: line.version + 1,
          }
        }),
      }
      handovers[index] = corrected
      log(current.occupancyId, 'HANDOVER_CORRECTED', { reason: text(body.reason), handoverId: current.id })
      return HttpResponse.json(corrected)
    }),
  )

  /** Biên bản đã xác nhận loại `kind` của lượt `occupancyId`. */
  function confirmed(occupancyId: string, kind: Handover['kind']) {
    return handovers.find((h) => h.occupancyId === occupancyId && h.kind === kind && h.status === 'CONFIRMED')
  }

  /** Phần đầu biên bản từ thân request; bên kia mặc định là người cư trú (H9). */
  function header(stay: Occupancy, kind: Handover['kind'], body: Record<string, unknown>): Partial<Handover> {
    const staffId = text(body.staffId)
    return {
      occupancyId: stay.id,
      placeId: stay.placeId,
      placeName: stay.placeName,
      kind,
      handedOn: text(body.handedOn),
      handedTime: text(body.handedTime),
      lastDay: kind === 'CHECK_OUT' ? text(body.lastDay) : null,
      staffId,
      staffName: staffId && (options.names?.[staffId] ?? `Người ${staffId}`),
      counterpart: text(body.counterpart),
      note: text(body.note),
      dissent: text(body.dissent),
    }
  }

  /** Xác nhận biên bản `kind` cho lượt: thay nháp cùng loại (nếu có), chênh lệch mở theo dõi ở biên bản trả (H10). */
  function confirmHandover(stay: Occupancy, kind: Handover['kind'], body: Record<string, unknown>, baseline: HandoverLine[]) {
    const draft = handovers.findIndex((h) => h.occupancyId === stay.id && h.kind === kind && h.status === 'DRAFT')
    if (draft >= 0) handovers.splice(draft, 1)
    const head = header(stay, kind, body)
    const saved = handoverFixture({
      ...head,
      id: String(nextId++),
      status: 'CONFIRMED',
      counterpart: head.counterpart ?? stay.personFullName,
      noBaseline: kind === 'CHECK_OUT' && confirmed(stay.id, 'CHECK_IN') == null,
      confirmedAt: `${today}T03:00:00Z`,
      lines: buildLines(kind, (body.lines as LineInput[] | undefined) ?? [], baseline, kind === 'CHECK_OUT'),
    })
    handovers.push(saved)
    return saved
  }

  /** Các mục từ dữ liệu gửi lên, như `HandoverService.build`: mục gốc lấy tên và số lượng theo biên bản nhận. */
  function buildLines(kind: Handover['kind'], inputs: LineInput[], baseline: HandoverLine[], followUp: boolean): HandoverLine[] {
    return inputs.map((input, index) => {
      const base = baseline.find((line) => line.id === input.baselineLineId)
      const outcome = kind === 'CHECK_IN' ? null : (input.outcome ?? (base == null && baseline.length > 0 ? 'EXTRA' : 'OK'))
      const opens = followUp && outcome != null && FOLLOWED.includes(outcome)
      return handoverLineFixture({
        id: String(nextId++),
        position: index + 1,
        baselineLineId: base?.id ?? null,
        itemId: base?.itemId ?? input.itemId ?? null,
        itemCode: base?.itemCode ?? null,
        label: base?.label ?? input.label ?? (input.itemId ? (options.names?.[input.itemId] ?? `Món ${input.itemId}`) : ''),
        expectedQty: base?.qty ?? null,
        qty: input.qty ?? base?.qty ?? 1,
        condition: input.condition ?? null,
        outcome,
        note: input.note ?? null,
        followStatus: opens ? 'OPEN' : null,
        assigneeId: opens ? (input.assigneeId ?? null) : null,
        assigneeName: opens && input.assigneeId ? (options.names?.[input.assigneeId] ?? `Người ${input.assigneeId}`) : null,
        dueOn: opens ? (input.dueOn ?? null) : null,
      })
    })
  }

  /** Đổi một mục có chênh lệch đang mở; kiểm `version` của mục. */
  function updateLine(id: string, body: Record<string, unknown>, apply: (line: HandoverLine) => HandoverLine) {
    for (const [index, handover] of handovers.entries()) {
      const line = handover.lines.find((candidate) => candidate.id === id)
      if (!line) continue
      if (line.version !== body.version) return conflict(`Handover line ${id} was changed by someone else`, 'VERSION_CONFLICT')
      if (line.followStatus !== 'OPEN') return conflict(`Handover line ${id} has no open follow-up`, 'NOT_OPEN')
      const saved = { ...apply(line), version: line.version + 1 }
      handovers[index] = { ...handover, lines: handover.lines.map((candidate) => (candidate.id === id ? saved : candidate)) }
      return HttpResponse.json(saved)
    }
    return notFound('Handover line', id)
  }

  return { stays, events, handovers, documents, preps, writes, requests, view }
}
