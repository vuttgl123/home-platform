import { http, HttpResponse } from 'msw'

import type { CostAmounts, CostItems, CostPlaces, CostTimeline } from '@/features/costs'

import { server } from './server'

type Spending = { purchase?: number; repair?: number; service?: number }

/** Số tiền ba loại và tổng của chúng, dạng chuỗi như backend gửi. */
export function costAmounts({ purchase = 0, repair = 0, service = 0 }: Spending = {}): CostAmounts {
  return { purchase: String(purchase), repair: String(repair), service: String(service), total: String(purchase + repair + service) }
}

/**
 * Chi phí của các tháng (hay năm) `periods`; kỳ không có trong `spending` là 0 ₫. `undated` là tiền mua không rõ ngày.
 * `totals` là tổng các kỳ, cộng thêm `undated` khi `allTime`, như backend.
 */
export function costTimeline(
  periods: string[],
  spending: Record<string, Spending> = {},
  { undated = { items: 0, amount: 0 }, allTime = false }: { undated?: { items: number; amount: number }; allTime?: boolean } = {},
): CostTimeline {
  const sum = (kind: keyof Spending) => periods.reduce((total, period) => total + (spending[period]?.[kind] ?? 0), 0)
  return {
    buckets: periods.map((period) => ({ period, ...costAmounts(spending[period]) })),
    totals: costAmounts({ purchase: sum('purchase') + (allTime ? undated.amount : 0), repair: sum('repair'), service: sum('service') }),
    undated: { items: undated.items, amount: String(undated.amount) },
  }
}

/** `count` tháng liền nhau bắt đầu từ `from` (`yyyy-MM`). */
export function months(from: string, count: number): string[] {
  const [year, month] = from.split('-').map(Number)
  return Array.from({ length: count }, (_, index) => new Date(Date.UTC(year, month - 1 + index)).toISOString().slice(0, 7))
}

type Answers = { item?: CostAmounts; timeline?: CostTimeline; places?: CostPlaces; items?: CostItems }

/**
 * Backend giả của chi phí: trả đúng dữ liệu đã cho và ghi lại đường dẫn kèm tham số của mọi lần gọi. Đổi `answers`
 * giữa test để lần tải lại thấy số mới.
 */
export function mockCostBackend(answers: Answers) {
  const requests: string[] = []
  const answer =
    (pick: () => object) =>
    ({ request }: { request: Request }) => {
      const url = new URL(request.url)
      requests.push(`${url.pathname.replace('/api/registry/costs', '')}${url.search}`)
      return HttpResponse.json(pick())
    }
  server.use(
    http.get('/api/registry/costs/timeline', answer(() => answers.timeline ?? costTimeline([]))),
    http.get('/api/registry/costs/places', answer(() => answers.places ?? { path: [], here: null, places: [] })),
    http.get('/api/registry/costs/items', answer(() => answers.items ?? { items: [], more: false })),
    http.get('/api/registry/costs/items/:id', answer(() => answers.item ?? costAmounts())),
  )
  return { answers, requests }
}
