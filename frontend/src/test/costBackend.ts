import { http, HttpResponse } from 'msw'

import type { CostAmounts } from '@/features/costs'

import { server } from './server'

/** Số tiền ba loại và tổng của chúng, dạng chuỗi như backend gửi. */
export function costAmounts({ purchase = 0, repair = 0, service = 0 }: { purchase?: number; repair?: number; service?: number } = {}): CostAmounts {
  return { purchase: String(purchase), repair: String(repair), service: String(service), total: String(purchase + repair + service) }
}

/**
 * Backend giả của chi phí: trả đúng dữ liệu đã cho và ghi lại đường dẫn kèm tham số của mọi lần gọi. Đổi `answers`
 * giữa test để lần tải lại thấy số mới.
 */
export function mockCostBackend(answers: { item?: CostAmounts }) {
  const requests: string[] = []
  const answer = (pick: () => object | undefined) => ({ request }: { request: Request }) => {
    const url = new URL(request.url)
    requests.push(`${url.pathname.replace('/api/registry/costs', '')}${url.search}`)
    return HttpResponse.json(pick() ?? {})
  }
  server.use(http.get('/api/registry/costs/items/:id', answer(() => answers.item ?? costAmounts())))
  return { answers, requests }
}
