import type { Present, RegistrySchemas } from '@/api'
import type { PlaceRef } from '@/features/places'

type S = RegistrySchemas
type Amount = 'purchase' | 'repair' | 'service' | 'total'
type Operation = { operation?: string | null }

/** Tiền đã chi chia ba loại và tổng; số tiền là chuỗi chữ số (đồng). Backend cộng, giao diện không tự cộng tiền. */
export type CostAmounts = Omit<Present<S['CostAmounts'], Amount>, 'operation'> & Operation

/** Chi phí của một tháng (`yyyy-MM`) hay một năm (`yyyy`). */
export type CostBucket = Omit<Present<S['CostBucket'], 'period' | Amount>, 'operation'> & Operation

/**
 * Chi phí theo thời gian, cũ trước, đủ cả kỳ 0 ₫. `undated` là tiền mua không rõ ngày: chỉ nằm trong `totals` khi
 * xem mọi lúc, và không bao giờ nằm trong `buckets`.
 */
export type CostTimeline = {
  buckets: CostBucket[]
  totals: CostAmounts
  undated: Present<S['UndatedPurchases'], 'items' | 'amount'>
}

export type CostPlaceRow = Omit<Present<S['CostPlaceRow'], 'placeId' | 'name' | 'hasChildren' | Amount>, 'operation'> & Operation

/**
 * Chi phí của các địa điểm ngay bên trong nơi đang xem, nhiều nhất trước; chỉ nơi có khoản chi.
 * `path` đi từ gốc tới chính nơi đang xem; `here` là các món đặt thẳng ở đó.
 */
export type CostPlaces = { path: PlaceRef[]; here: CostAmounts | null; places: CostPlaceRow[] }

export type CostItemRow = Present<S['CostItemRow'], 'itemId' | 'name' | 'placeId' | 'placeName' | 'removed' | Amount>

/** Các món chi nhiều nhất, nhiều nhất trước; `more` khi còn món khác không nằm trong danh sách. */
export type CostItems = { items: CostItemRow[]; more: boolean }

/** Khoảng tháng (`yyyy-MM`) gồm cả hai đầu, và mỗi cột là một tháng hay một năm. */
export type CostRange = { unit: 'MONTH' | 'YEAR'; from?: string; to?: string }

/** Phạm vi của một câu hỏi về chi phí; `null` là không lọc. */
export type CostScope = CostRange & { rootId: string | null; categoryId: string | null }
