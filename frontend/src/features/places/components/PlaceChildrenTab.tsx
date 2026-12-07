import { ChevronRightIcon, LayersIcon } from 'lucide-react'
import { useState } from 'react'

import { CursorListView } from '@/components/data/CursorListView'
import { RowList, RowListLink } from '@/components/data/RowList'
import { EmptyState } from '@/components/feedback/EmptyState'
import { Toolbar } from '@/components/page/Section'

import { useChildren } from '../queries'
import { placeUrl } from '../routes'
import type { PlaceDetail } from '../types'
import { InsideSwitch } from './InsideSwitch'
import { PlaceSubtreeTable } from './PlaceSubtreeTable'

/**
 * Tab "Bên trong": các chỗ con của địa điểm (dùng chung dữ liệu với nhánh của nó trên cây), hoặc
 * với công tắc "Cả bên trong", mọi chỗ bên trong ở dạng bảng.
 * @param addAction nút thêm chỗ con
 */
export function PlaceChildrenTab({ ws, place, addAction }: { ws: string; place: PlaceDetail; addAction: React.ReactNode }) {
  const children = useChildren(ws, place.id)
  const [whole, setWhole] = useState(false)
  return (
    <CursorListView
      // "Cả bên trong" là một bảng khác, tự lo phần tải thêm của nó.
      list={whole ? { ...children, hasMore: false } : children}
      empty={
        <EmptyState
          icon={LayersIcon}
          title="Chưa có chỗ nào bên trong"
          description={`Tầng, phòng hay khu vực nằm trong ${place.name} sẽ hiện ở đây.`}
          action={addAction}
        />
      }
    >
      {(places) => (
        <div className="flex flex-col gap-3">
          <Toolbar actions={addAction}>
            <InsideSwitch ws={ws} placeId={place.id} checked={whole} onChange={setWhole} />
          </Toolbar>
          {whole ? (
            <PlaceSubtreeTable ws={ws} place={place} />
          ) : (
            <RowList>
              {places.map((child) => (
                <li key={child.id}>
                  <RowListLink to={placeUrl(ws, child.id)}>
                    <span className="min-w-0 flex-1 truncate text-sm font-medium">{child.name}</span>
                    {child.code && <span className="shrink-0 text-xs text-muted-foreground tabular-nums">{child.code}</span>}
                    <ChevronRightIcon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                  </RowListLink>
                </li>
              ))}
            </RowList>
          )}
        </div>
      )}
    </CursorListView>
  )
}
