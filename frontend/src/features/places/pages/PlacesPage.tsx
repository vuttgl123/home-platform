import { MapPinIcon, PlusIcon } from 'lucide-react'
import { useState } from 'react'
import { useParams } from 'react-router'

import { EmptyState } from '@/components/feedback/EmptyState'
import { PageHeader } from '@/components/page/PageHeader'
import { Stack } from '@/components/page/Stack'
import { Button } from '@/components/ui/button'
import { filterableDefs, useAllFieldDefs } from '@/features/catalog'
import { useUrlFilter } from '@/hooks/use-url-filter'

import { PlaceFilters } from '../components/PlaceFilters'
import { PlaceFormDialog } from '../components/PlaceFormDialog'
import { PlaceListTable } from '../components/PlaceListTable'
import { readPlaceFilter, writePlaceFilter } from '../placeFilter'
import { usePlaceList } from '../queries'

/** Trang `/w/:workspaceId/places`: mọi địa điểm dạng bảng, tìm chữ và lọc (spec Đợt 11, S3). */
export function PlacesPage() {
  const { workspaceId = '' } = useParams()
  const fieldDefs = useAllFieldDefs(workspaceId, 'PLACE')
  const defs = fieldDefs.data ?? []
  const { filter, settled, settledParams, update } = useUrlFilter((params) => readPlaceFilter(params, defs), writePlaceFilter)
  // Điều kiện trên URL chỉ đọc được khi đã có danh sách mục; chờ để không tải một lần không có chúng.
  const waiting = settledParams.has('f') && fieldDefs.isPending
  const list = usePlaceList(workspaceId, settled, !waiting)
  const filtered = writePlaceFilter(settled).size > 0
  const [adding, setAdding] = useState(false)

  const addButton = (
    <Button onClick={() => setAdding(true)}>
      <PlusIcon aria-hidden="true" />
      Thêm địa điểm
    </Button>
  )

  return (
    <Stack>
      <PageHeader title="Địa điểm" description="Toà nhà, tầng, phòng và mọi chỗ khác của không gian này." actions={addButton} />
      <PlaceFilters ws={workspaceId} filter={filter} defs={filterableDefs(defs, filter.placeTypeId)} onChange={update} />
      <PlaceListTable
        ws={workspaceId}
        list={list}
        empty={
          filtered ? (
            'Không có địa điểm nào khớp bộ lọc'
          ) : (
            <EmptyState icon={MapPinIcon} title="Chưa có địa điểm" description="Thêm toà nhà trước, rồi thêm tầng và phòng vào trong nó." action={addButton} />
          )
        }
      />
      <PlaceFormDialog ws={workspaceId} mode="create" parent="choose" open={adding} onOpenChange={setAdding} />
    </Stack>
  )
}
