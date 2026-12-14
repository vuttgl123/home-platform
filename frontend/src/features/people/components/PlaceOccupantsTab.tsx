import { UserPlusIcon } from 'lucide-react'
import { useState, type ReactNode } from 'react'

import { Stack } from '@/components/page/Stack'
import { CollapsibleSection, Section, Toolbar } from '@/components/page/Section'
import { Button } from '@/components/ui/button'
import { InsideSwitch, type PlaceDetail } from '@/features/places'

import { useOccupanciesAtPlace, useOccupanciesInSubtree } from '../queries'
import type { Occupancy } from '../types'
import { OccupancyActions } from './OccupancyActions'
import { OccupancyFormDialog } from './OccupancyFormDialog'
import { OccupancyList } from './OccupancyList'
import { OccupancyTimelineCard } from './OccupancyTimeline'

/**
 * Tab "Người ở" của một địa điểm: đang ở, sắp đến, đã rời (chỉ tải khi mở). Địa điểm có chỗ con
 * thì xem được người đang ở trong cả bên trong (ví dụ cả toà nhà).
 *
 * @param planStay nút "Xếp chỗ" do `app/` ghép vào (nghiệp vụ lượt); có nó thì "Thêm người ở" (ghi theo ngày) lùi xuống nút phụ
 */
export function PlaceOccupantsTab({ ws, place, planStay }: { ws: string; place: PlaceDetail; planStay?: ReactNode }) {
  const [whole, setWhole] = useState(false)
  const [showPast, setShowPast] = useState(false)
  const [adding, setAdding] = useState(false)
  const current = useOccupanciesAtPlace(ws, place.id, 'CURRENT', { enabled: !whole })
  const upcoming = useOccupanciesAtPlace(ws, place.id, 'UPCOMING', { enabled: !whole })
  const past = useOccupanciesAtPlace(ws, place.id, 'PAST', { enabled: !whole && showPast })
  const inside = useOccupanciesInSubtree(ws, place.id, whole)
  const shared = { ws, show: 'person', actions: (row: Occupancy) => <OccupancyActions ws={ws} row={row} /> } as const

  return (
    <Stack>
      <Toolbar
        actions={
          <>
            {planStay}
            <Button variant={planStay ? 'outline' : 'default'} onClick={() => setAdding(true)}>
              <UserPlusIcon aria-hidden="true" />
              Thêm người ở
            </Button>
          </>
        }
      >
        <InsideSwitch ws={ws} placeId={place.id} checked={whole} onChange={setWhole} />
      </Toolbar>
      {whole ? (
        <Section title="Đang ở bên trong">
          <OccupancyList {...shared} label="Đang ở bên trong" list={inside} showBoth empty="Không ai đang ở bên trong." />
        </Section>
      ) : (
        <>
          <OccupancyTimelineCard ws={ws} owner={{ placeId: place.id }} />
          <Section title="Đang ở">
            <OccupancyList {...shared} label="Đang ở" list={current} empty="Chưa có ai đang ở." />
          </Section>
          <Section title="Sắp đến">
            <OccupancyList {...shared} label="Sắp đến" list={upcoming} empty="Không có ai sắp đến." />
          </Section>
          <CollapsibleSection title="Đã rời" open={showPast} onOpenChange={setShowPast}>
            <OccupancyList {...shared} label="Đã rời" list={past} empty="Chưa ai rời đi." />
          </CollapsibleSection>
        </>
      )}
      <OccupancyFormDialog ws={ws} mode="create" place={{ id: place.id, name: place.name }} open={adding} onOpenChange={setAdding} />
    </Stack>
  )
}
