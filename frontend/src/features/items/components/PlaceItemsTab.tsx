import { PlusIcon } from 'lucide-react'
import { useState } from 'react'

import { CollapsibleSection, Section, Toolbar } from '@/components/page/Section'
import { Stack } from '@/components/page/Stack'
import { Button } from '@/components/ui/button'
import { InsideSwitch, type PlaceDetail } from '@/features/places'

import { useItemsAtPlace, useItemsInSubtree } from '../queries'
import { ItemFormDialog } from './ItemFormDialog'
import { ItemList } from './ItemList'

/**
 * Tab "Đồ đạc" của một địa điểm: đang có (theo tên) và đã gỡ (mới gỡ trước, chỉ tải khi mở).
 * Địa điểm có chỗ con thì xem được đồ trong cả bên trong (ví dụ cả toà nhà).
 */
export function PlaceItemsTab({ ws, place }: { ws: string; place: PlaceDetail }) {
  const [whole, setWhole] = useState(false)
  const [showRemoved, setShowRemoved] = useState(false)
  const [adding, setAdding] = useState(false)
  const current = useItemsAtPlace(ws, place.id, false, { enabled: !whole })
  const removed = useItemsAtPlace(ws, place.id, true, { enabled: !whole && showRemoved })
  const inside = useItemsInSubtree(ws, place.id, whole)

  return (
    <Stack>
      <Toolbar
        actions={
          <Button onClick={() => setAdding(true)}>
            <PlusIcon aria-hidden="true" />
            Thêm đồ
          </Button>
        }
      >
        <InsideSwitch ws={ws} placeId={place.id} checked={whole} onChange={setWhole} />
      </Toolbar>
      {whole ? (
        <Section title="Đang có bên trong">
          <ItemList ws={ws} list={inside} showPlace empty="Không có đồ nào bên trong." />
        </Section>
      ) : (
        <>
          <Section title="Đang có">
            <ItemList ws={ws} list={current} empty="Chưa có đồ nào ở đây." />
          </Section>
          <CollapsibleSection title="Đã gỡ" open={showRemoved} onOpenChange={setShowRemoved}>
            <ItemList ws={ws} list={removed} removed empty="Chưa gỡ món nào." />
          </CollapsibleSection>
        </>
      )}
      <ItemFormDialog ws={ws} mode="create" place={{ id: place.id, name: place.name }} open={adding} onOpenChange={setAdding} />
    </Stack>
  )
}
