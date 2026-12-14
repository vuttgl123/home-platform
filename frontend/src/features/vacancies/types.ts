import type { Present, RegistrySchemas } from '@/api'

type S = RegistrySchemas

/**
 * Một địa điểm còn xếp được thêm người suốt khoảng tìm (spec Đợt 6, L4; Đợt 13, H14): `occupantCount` là
 * số đang ở hôm nay, `peak` số giữ chỗ cao nhất trong khoảng, `free` = sức chứa − `peak` (trống khi chưa
 * đặt sức chứa). `id` là `placeId`, để dùng chung bộ phân trang.
 */
export type Vacancy = Omit<
  Present<S['VacancyResponse'], 'placeId' | 'name' | 'placeTypeId' | 'status' | 'occupantCount'>,
  'ancestors'
> & { id: string; ancestors: { id: string; name: string }[] }

/**
 * Bộ lọc của trang Chỗ trống; `null` là không lọc. `from`/`to` là khoảng cần chỗ (`YYYY-MM-DD`): trống
 * từ là hôm nay, trống đến là bằng từ (spec Đợt 13, H14).
 */
export type VacancyFilter = { placeTypeId: string | null; rootId: string | null; from: string | null; to: string | null }
