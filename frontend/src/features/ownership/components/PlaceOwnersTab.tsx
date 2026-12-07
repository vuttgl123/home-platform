import { UserPlusIcon } from 'lucide-react'
import { useState } from 'react'

import { CollapsibleSection, Section, Toolbar } from '@/components/page/Section'
import { Stack } from '@/components/page/Stack'
import { Button } from '@/components/ui/button'
import { InsideSwitch, type PlaceDetail } from '@/features/places'

import { useOwnershipsAtPlace, useOwnershipsInSubtree } from '../queries'
import type { Ownership } from '../types'
import { OwnershipActions } from './OwnershipActions'
import { OwnershipFormDialog } from './OwnershipFormDialog'
import { OwnershipList } from './OwnershipList'

/**
 * Tab "Sở hữu" của một địa điểm: đang sở hữu (kèm tổng tỷ lệ), sắp tới, đã thôi (chỉ tải khi mở).
 * Địa điểm có chỗ con thì xem được ai đang sở hữu các chỗ bên trong (ví dụ các căn của một toà).
 */
export function PlaceOwnersTab({ ws, place }: { ws: string; place: PlaceDetail }) {
  const [whole, setWhole] = useState(false)
  const [showPast, setShowPast] = useState(false)
  const [adding, setAdding] = useState(false)
  const current = useOwnershipsAtPlace(ws, place.id, 'CURRENT', { enabled: !whole })
  const upcoming = useOwnershipsAtPlace(ws, place.id, 'UPCOMING', { enabled: !whole })
  const past = useOwnershipsAtPlace(ws, place.id, 'PAST', { enabled: !whole && showPast })
  const inside = useOwnershipsInSubtree(ws, place.id, whole)
  const shared = { ws, show: 'person', actions: (row: Ownership) => <OwnershipActions ws={ws} row={row} /> } as const

  return (
    <Stack>
      <Toolbar
        actions={
          <Button onClick={() => setAdding(true)}>
            <UserPlusIcon aria-hidden="true" />
            Thêm chủ
          </Button>
        }
      >
        <InsideSwitch ws={ws} placeId={place.id} checked={whole} onChange={setWhole} />
      </Toolbar>
      {whole ? (
        <Section title="Đang sở hữu bên trong">
          <OwnershipList {...shared} label="Đang sở hữu bên trong" list={inside} showBoth empty="Không ai đang sở hữu bên trong." />
        </Section>
      ) : (
        <>
          <Section title="Đang sở hữu">
            <OwnershipList {...shared} label="Đang sở hữu" list={current} showTotal empty="Chưa có ai đang sở hữu." />
          </Section>
          <Section title="Sắp tới">
            <OwnershipList {...shared} label="Sắp tới" list={upcoming} empty="Không có ai sắp sở hữu." />
          </Section>
          <CollapsibleSection title="Đã thôi" open={showPast} onOpenChange={setShowPast}>
            <OwnershipList {...shared} label="Đã thôi" list={past} empty="Chưa ai thôi sở hữu." />
          </CollapsibleSection>
        </>
      )}
      <OwnershipFormDialog ws={ws} mode="create" place={{ id: place.id, name: place.name }} open={adding} onOpenChange={setAdding} />
    </Stack>
  )
}
