import { CoverImage } from '@/components/common/CoverImage'
import { ToneBadge } from '@/components/data/ToneBadge'
import { RecordHeader } from '@/components/page/RecordHeader'
import { Badge } from '@/components/ui/badge'
import { usePlaceTypes } from '@/features/catalog'
import { thumbnailUrl } from '@/features/media'
import { formatDateTime } from '@/lib/format'

import { PLACE_STATUS_LABEL, PLACE_STATUS_TONE } from '../labels'
import { placeUrl } from '../routes'
import type { PlaceDetail } from '../types'

/**
 * Đầu trang của một địa điểm: chuỗi tổ tiên, ảnh bìa (nếu có), tên, loại, trạng thái, mã, lần sửa cuối.
 * @param actions các nút thao tác, đặt bên phải tên
 */
export function PlaceHeader({ ws, place, actions }: { ws: string; place: PlaceDetail; actions?: React.ReactNode }) {
  const typeName = usePlaceTypes(ws).data?.find((type) => type.id === place.placeTypeId)?.name
  return (
    <RecordHeader
      trail={[
        { label: 'Địa điểm', to: `/w/${ws}/places` },
        ...place.ancestors.map((ancestor) => ({ label: ancestor.name, to: placeUrl(ws, ancestor.id) })),
      ]}
      media={<CoverImage src={place.coverFileId ? thumbnailUrl(ws, place.coverFileId) : null} alt={`Ảnh bìa của ${place.name}`} />}
      title={place.name}
      facts={[
        { label: 'Loại', value: <Badge variant="secondary">{typeName ?? '…'}</Badge> },
        { label: 'Trạng thái', value: <ToneBadge tone={PLACE_STATUS_TONE[place.status]}>{PLACE_STATUS_LABEL[place.status]}</ToneBadge> },
        { label: 'Mã', value: place.code && <span className="tabular-nums">{place.code}</span> },
        { label: 'Cập nhật', value: `Sửa lần cuối ${formatDateTime(place.updatedAt)}` },
      ]}
      actions={actions}
    />
  )
}
