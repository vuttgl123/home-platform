import { isId } from '@/lib/ids'

import type { CostRange } from './types'

/** 12 tháng gần nhất, một năm (`'2025'`), hay mọi lúc. */
export type CostPeriodChoice = '12m' | 'all' | `${number}`

export const COST_TABS = [
  { value: 'months', label: 'Theo thời gian' },
  { value: 'places', label: 'Theo địa điểm' },
  { value: 'items', label: 'Theo món' },
  { value: 'reconciliation', label: 'Đối soát' },
] as const

export type CostTab = (typeof COST_TABS)[number]['value']

/** Điều đang xem ở trang Chi phí. `rootId` là địa điểm đang xem: chọn toà hay đi sâu vào bên trong đều đổi nó. */
export type CostFilter = { period: CostPeriodChoice; rootId: string | null; categoryId: string | null; tab: CostTab }

/** Bộ lọc từ URL (`?period=`, `?root=`, `?category=`, `?tab=`); giá trị lạ về mặc định. */
export function readCostFilter(params: URLSearchParams): CostFilter {
  const period = params.get('period') ?? ''
  const root = params.get('root')
  const category = params.get('category')
  return {
    period: period === 'all' || /^\d{4}$/.test(period) ? (period as CostPeriodChoice) : '12m',
    rootId: isId(root) ? root : null,
    categoryId: isId(category) ? category : null,
    tab: COST_TABS.find((tab) => tab.value === params.get('tab'))?.value ?? 'months',
  }
}

/** Ngược lại với `readCostFilter`; giá trị mặc định vắng khỏi URL. */
export function writeCostFilter(filter: CostFilter): URLSearchParams {
  const params = new URLSearchParams()
  if (filter.period !== '12m') params.set('period', filter.period)
  if (filter.rootId) params.set('root', filter.rootId)
  if (filter.categoryId) params.set('category', filter.categoryId)
  if (filter.tab !== 'months') params.set('tab', filter.tab)
  return params
}

/** Khoảng tháng gửi backend, gồm cả hai đầu. Mọi lúc thì không chặn đầu nào và xem theo năm. */
export function periodRange(period: CostPeriodChoice, today: string): CostRange {
  if (period === 'all') return { unit: 'YEAR' }
  if (period !== '12m') return { unit: 'MONTH', from: `${period}-01`, to: `${period}-12` }
  const [year, month] = today.split('-').map(Number)
  return { unit: 'MONTH', from: new Date(Date.UTC(year, month - 12)).toISOString().slice(0, 7), to: today.slice(0, 7) }
}
