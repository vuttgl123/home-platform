import { FolderInputIcon, HashIcon, MapPinIcon, PencilIcon, PlusIcon, PrinterIcon, Trash2Icon } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useParams } from 'react-router'

import { ActionMenu } from '@/components/common/ActionMenu'
import { ButtonLink } from '@/components/common/ButtonLink'
import { Stack } from '@/components/page/Stack'
import { RecordView } from '@/components/page/RecordView'
import { UrlTabs, type UrlTab } from '@/components/page/UrlTabs'
import { Button } from '@/components/ui/button'
import { useScheduleReturn } from '@/lib/operation-navigation'

import { AddressDialog } from '../components/AddressDialog'
import { DeletePlaceDialog } from '../components/DeletePlaceDialog'
import { MovePlaceDialog } from '../components/MovePlaceDialog'
import { PlaceChildrenTab } from '../components/PlaceChildrenTab'
import { PlaceFormDialog } from '../components/PlaceFormDialog'
import { PlaceHeader } from '../components/PlaceHeader'
import { PlaceHistoryTab } from '../components/PlaceHistoryTab'
import { PlaceOverviewTab } from '../components/PlaceOverviewTab'
import { ReissuePlaceCodeDialog } from '../components/ReissuePlaceCodeDialog'
import { usePlace } from '../queries'
import { placeUrl } from '../routes'
import type { PlaceDetail } from '../types'

const SLOTS = [
  { value: 'owners', label: 'Sở hữu' },
  { value: 'people', label: 'Người ở' },
  { value: 'items', label: 'Đồ đạc' },
  { value: 'photos', label: 'Ảnh' },
  { value: 'operations', label: 'Nhật ký vận hành' },
] as const

/**
 * Nội dung của những tab thuộc nghiệp vụ dựa trên địa điểm (sở hữu, người ở, đồ đạc). Trang địa điểm không
 * nhập các feature đó; `app/` ghép chúng vào. Tab không có nội dung thì không hiện.
 */
export type PlaceTabSlots = Partial<Record<(typeof SLOTS)[number]['value'], (ws: string, place: PlaceDetail) => ReactNode>>

/**
 * Phần "Cần chuẩn bị" của nghiệp vụ lượt (spec Đợt 13, H10), do `app/` ghép vào: `action` là nút đặt cạnh
 * "Sửa", `panel` là khung các điều kiện, ngay dưới đầu trang và thấy ở mọi tab.
 */
export type PlacePrepSlots = {
  action: (ws: string, place: PlaceDetail) => ReactNode
  panel: (ws: string, place: PlaceDetail) => ReactNode
}

type DialogName = 'edit' | 'addChild' | 'move' | 'address' | 'reissueCode' | 'delete'

/** Trang `/w/:workspaceId/places/:placeId`, màn hình chính. Tab đang mở nằm trên URL (`?tab=`). */
export function PlacePage({ tabs = {}, prep }: { tabs?: PlaceTabSlots; prep?: PlacePrepSlots }) {
  const { workspaceId = '', placeId } = useParams()
  return (
    <RecordView
      id={placeId}
      query={usePlace(workspaceId, placeId)}
      notFound={{ description: 'Địa điểm này không có, hoặc đã bị xoá.', homeHref: `/w/${workspaceId}` }}
    >
      {(place) => <PlaceView ws={workspaceId} place={place} slots={tabs} prep={prep} />}
    </RecordView>
  )
}

function PlaceView({ ws, place, slots, prep }: { ws: string; place: PlaceDetail; slots: PlaceTabSlots; prep?: PlacePrepSlots }) {
  const [dialog, setDialog] = useState<DialogName | null>(null)
  const calendar = useScheduleReturn(ws)
  const show = (name: DialogName) => () => setDialog(name)
  const dialogProps = (name: DialogName) => ({ ws, place, open: dialog === name, onOpenChange: (open: boolean) => setDialog(open ? name : null) })

  const tabs: UrlTab[] = [
    {
      value: 'overview',
      label: 'Tổng quan',
      content: (
        <PlaceOverviewTab
          ws={ws}
          place={place}
          addressActions={
            <Button variant="outline" size="sm" onClick={show('address')}>
              {place.address ? 'Sửa địa chỉ' : 'Thêm địa chỉ'}
            </Button>
          }
        />
      ),
    },
    {
      value: 'children',
      label: 'Bên trong',
      content: (
        <PlaceChildrenTab
          ws={ws}
          place={place}
          addAction={
            <Button onClick={show('addChild')}>
              <PlusIcon aria-hidden="true" />
              Thêm chỗ con
            </Button>
          }
        />
      ),
    },
    ...SLOTS.flatMap(({ value, label }) => (slots[value] ? [{ value, label, content: slots[value](ws, place) }] : [])),
    { value: 'history', label: 'Lịch sử', content: <PlaceHistoryTab ws={ws} place={place} /> },
  ]

  return (
    <Stack>
      <PlaceHeader
        ws={ws}
        place={place}
        actions={
          <>
            {calendar && <ButtonLink variant="outline" to={calendar}>Về lịch bàn giao</ButtonLink>}
            {prep?.action(ws, place)}
            <Button variant="outline" onClick={show('edit')}>
              <PencilIcon aria-hidden="true" />
              Sửa
            </Button>
            <ActionMenu
              label="Thao tác khác"
              variant="page"
              groups={[
                [
                  { label: 'Di chuyển', icon: FolderInputIcon, onSelect: show('move') },
                  { label: 'Địa chỉ', icon: MapPinIcon, onSelect: show('address') },
                  { label: place.code ? 'Cấp mã mới' : 'Cấp mã', icon: HashIcon, onSelect: show('reissueCode') },
                  { label: 'In hồ sơ', icon: PrinterIcon, newTab: `${placeUrl(ws, place.id)}/print` },
                ],
                [{ label: 'Xoá', icon: Trash2Icon, destructive: true, onSelect: show('delete') }],
              ]}
            />
          </>
        }
      />
      {prep?.panel(ws, place)}
      <UrlTabs tabs={tabs} />
      <PlaceFormDialog mode="edit" {...dialogProps('edit')} />
      <PlaceFormDialog
        ws={ws}
        mode="create"
        parent={place}
        open={dialog === 'addChild'}
        onOpenChange={(open) => setDialog(open ? 'addChild' : null)}
      />
      <MovePlaceDialog {...dialogProps('move')} />
      <AddressDialog {...dialogProps('address')} />
      <ReissuePlaceCodeDialog {...dialogProps('reissueCode')} />
      <DeletePlaceDialog {...dialogProps('delete')} />
    </Stack>
  )
}
