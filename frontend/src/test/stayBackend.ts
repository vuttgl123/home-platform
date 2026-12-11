import { http, HttpResponse } from 'msw'

import type { Occupancy, StayWarning } from '@/features/people'
import type { Handover, PlacePrep, StayDocument, StayEvent } from '@/features/stays'

import {
  handover as handoverFixture,
  occupancy as occupancyFixture,
  placePrep as prepFixture,
  problem,
  stayDocument as documentFixture,
  stayEvent as eventFixture,
} from './fixtures'
import { server } from './server'

/** Một request ghi mà backend giả đã nhận. */
export type StayWrite = { method: string; path: string; body: unknown }

/** Ngày `YYYY-MM-DD` cộng `days` ngày (theo lịch). */
function plusDays(date: string, days: number): string {
  const [year, month, day] = date.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1, day + days)).toISOString().slice(0, 10)
}

/**
 * Backend giả của lượt cư trú (spec Đợt 13), có trạng thái, đủ luật cho test giao diện: trạng thái và
 * cảnh báo tính theo `today` như backend (H5, H6), nhật ký cũ nhất trước; xếp chỗ, dời lịch, gia hạn,
 * khôi phục, chuyển chỗ kiểm sức chứa theo H4 và H7 (409 `PLACE_NOT_FOR_STAYS`, `OVER_CAPACITY` kèm
 * `peak`, `fullRanges`); `version` được kiểm tra.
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
  let nextId = 8000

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
    http.get('/api/registry/places/:id/prep', ({ params, request }) => {
      const all = new URL(request.url).searchParams.get('all') === 'true'
      return HttpResponse.json(preps.filter((p) => p.placeId === params.id && (all || p.clearedOn == null)))
    }),
  )

  return { stays, events, handovers, documents, preps, writes, view }
}
