import type { Present, RegistrySchemas } from '@/api'
import type { CostTimeline } from '@/features/costs'
import type { ItemStatus } from '@/features/items'

/** Một loại địa điểm có ít nhất một chỗ: tổng số chỗ, và số chỗ có người đang ở hôm nay. */
export type PlaceTypeCount = Present<RegistrySchemas['PlaceTypeCount'], 'typeId' | 'name' | 'total' | 'occupied'>

/** Số thay đổi của một ngày (giờ Việt Nam) theo hành động. */
export type DayActivity = Present<RegistrySchemas['DayActivity'], 'date' | 'created' | 'updated' | 'deleted' | 'restored'>

/** Một người sắp chuyển đi: đang ở, ngày kết thúc trong 30 ngày tới (spec Đợt 6, L5). */
export type EndingSoonRow = Present<
  RegistrySchemas['EndingSoonRow'],
  'occupancyId' | 'personId' | 'personName' | 'placeId' | 'placeName' | 'endDate'
>

/** Số lượt nhận, trả chỗ, chênh lệch bàn giao và địa điểm cần chuẩn bị. */
export type StayOps = Required<RegistrySchemas['StayOpsResponse']>

/** Số liệu của trang tổng quan; mọi con số chỉ tính bản ghi chưa xoá. */
export type Overview = {
  places: number
  placeTypes: PlaceTypeCount[]
  /** Tổng số hồ sơ người. */
  people: number
  /** Số người khác nhau đang ở một địa điểm hôm nay. */
  peopleLiving: number
  /** Đủ bốn trạng thái; trạng thái không có món nào là 0. */
  itemsByStatus: Record<ItemStatus, number>
  /** Số bản ghi chưa có mã, như `GET /codes/status`. */
  missingCodes: { places: number; items: number }
  /**
   * 14 ngày gần nhất tính cả hôm nay, cũ trước. Có thể thiếu khi registry chạy bản trước khi có trường
   * này: trang vẫn hiện, chỉ thiếu biểu đồ hoạt động.
   */
  activityByDay?: DayActivity[]
  /** Người sắp chuyển đi: tổng số và tối đa 10 dòng gần nhất. Thiếu khi registry chạy bản cũ: thẻ ẩn đi. */
  endingSoon?: { total: number; rows: EndingSoonRow[] }
  /** Tiền đã chi tháng này và 11 tháng trước. Thiếu khi registry chạy bản cũ: phần này ẩn đi. */
  costs?: CostTimeline
  /** Thiếu khi registry chạy bản cũ: phần Vận hành cư trú ẩn đi. */
  stays?: StayOps
}
