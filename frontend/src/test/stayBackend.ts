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

/**
 * Backend giả của lượt cư trú (spec Đợt 13), có trạng thái, đủ luật cho test giao diện: trạng thái và
 * cảnh báo tính theo `today` như backend (H5, H6), nhật ký cũ nhất trước.
 *
 * @param options.today ngày "hôm nay" của backend, `YYYY-MM-DD`
 */
export function mockStayBackend(options: {
  today?: string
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
    http.get('/api/registry/places/:id/prep', ({ params, request }) => {
      const all = new URL(request.url).searchParams.get('all') === 'true'
      return HttpResponse.json(preps.filter((p) => p.placeId === params.id && (all || p.clearedOn == null)))
    }),
  )

  return { stays, events, handovers, documents, preps, writes, view }
}
