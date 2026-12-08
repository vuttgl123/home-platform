import { ArrowRightLeftIcon, FolderInputIcon, HashIcon, PackageMinusIcon, PencilIcon, Trash2Icon, Undo2Icon, UserRoundIcon } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router'

import { ActionMenu } from '@/components/common/ActionMenu'
import { CoverImage } from '@/components/common/CoverImage'
import { PersonAvatar } from '@/components/common/PersonAvatar'
import { ToneBadge } from '@/components/data/ToneBadge'
import { InfoCard, InfoGrid, InfoList } from '@/components/page/InfoCard'
import { RecordHeader } from '@/components/page/RecordHeader'
import { RecordView } from '@/components/page/RecordView'
import { Stack } from '@/components/page/Stack'
import { UrlTabs } from '@/components/page/UrlTabs'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { AttributeView, useFieldDefs } from '@/features/catalog'
import { COST_KINDS, useItemCosts } from '@/features/costs'
import { thumbnailUrl } from '@/features/media'
import { placeUrl, usePlace } from '@/features/places'
import { todayInBusinessZone } from '@/lib/dates'
import { formatDate, formatDateTime } from '@/lib/format'
import { formatMoney, perUnit } from '@/lib/money'

import { ChangeOwnerDialog } from '../components/ChangeOwnerDialog'
import { DeleteItemDialog } from '../components/DeleteItemDialog'
import { ItemFormDialog } from '../components/ItemFormDialog'
import { ItemHistoryTab } from '../components/ItemHistoryTab'
import { ItemPhotosTab } from '../components/ItemPhotosTab'
import { MoveItemDialog } from '../components/MoveItemDialog'
import { PutBackItemDialog } from '../components/PutBackItemDialog'
import { ReissueItemCodeDialog } from '../components/ReissueItemCodeDialog'
import { RemoveItemDialog } from '../components/RemoveItemDialog'
import { ReplaceItemDialog } from '../components/ReplaceItemDialog'
import { ITEM_STATUS_LABEL, ITEM_STATUS_TONE, warrantyLine } from '../labels'
import { useItem } from '../queries'
import type { ItemDetail } from '../types'

type DialogName = 'edit' | 'move' | 'remove' | 'replace' | 'owner' | 'reissueCode' | 'putBack' | 'delete'

/** Các tab của trang món đồ thuộc nghiệp vụ khác; trang món đồ không nhập các feature đó. */
export type ItemTabSlots = { maintenance?: (ws: string, item: ItemDetail) => ReactNode }

/** Trang `/w/:workspaceId/items/:itemId`: một món đồ và vòng đời của nó. Món đã gỡ chỉ đọc, trừ đưa lại và xoá. */
export function ItemPage({ tabs = {} }: { tabs?: ItemTabSlots }) {
  const { workspaceId = '', itemId } = useParams()
  return (
    <RecordView
      id={itemId}
      query={useItem(workspaceId, itemId)}
      notFound={{ description: 'Món đồ này không có, hoặc đã bị xoá.', homeHref: `/w/${workspaceId}/items` }}
    >
      {(item) => <ItemView ws={workspaceId} item={item} slots={tabs} />}
    </RecordView>
  )
}

function ItemView({ ws, item, slots }: { ws: string; item: ItemDetail; slots: ItemTabSlots }) {
  const [dialog, setDialog] = useState<DialogName | null>(null)
  // Món đã bị thay: đọc món thay nó để biết có đưa lại được không.
  const replacement = useItem(ws, item.replacedByItemId)
  // Tổ tiên của chỗ đặt cho thanh đường dẫn; chưa tải xong (hay không mở được) thì chỉ có tên chỗ đặt.
  const place = usePlace(ws, item.placeId)
  const ancestors = place.data?.id === item.placeId ? place.data.ancestors : []
  const removed = item.removedAt != null
  // Đưa lại bị chặn khi món thay nó còn đó; món thay đã bị xoá (404) thì đưa lại được.
  const replacementAlive = item.replacedByItemId != null && (replacement.data != null || (replacement.isLoading && !replacement.error))
  const show = (name: DialogName) => () => setDialog(name)
  const dialogProps = (name: DialogName) => ({ ws, item, open: dialog === name, onOpenChange: (open: boolean) => setDialog(open ? name : null) })

  return (
    <Stack>
      <RecordHeader
        trail={[
          { label: 'Đồ đạc', to: `/w/${ws}/items` },
          ...ancestors.map((ancestor) => ({ label: ancestor.name, to: placeUrl(ws, ancestor.id) })),
          { label: item.placeName, to: `${placeUrl(ws, item.placeId)}?tab=items` },
        ]}
        media={<CoverImage src={item.coverFileId ? thumbnailUrl(ws, item.coverFileId) : null} alt={`Ảnh bìa của ${item.name}`} />}
        title={item.name}
        facts={[
          { label: 'Nhóm', value: item.categoryName && <Badge variant="secondary">{item.categoryName}</Badge> },
          { label: 'Trạng thái', value: <ToneBadge tone={ITEM_STATUS_TONE[item.status]}>{ITEM_STATUS_LABEL[item.status]}</ToneBadge> },
          { label: 'Số lượng', value: [item.quantity, item.unit].filter((part) => part != null).join(' ') },
          { label: 'Chủ', value: item.ownerPersonId && <Owner ws={ws} id={item.ownerPersonId} name={item.ownerName} /> },
          { label: 'Cập nhật', value: `Sửa lần cuối ${formatDateTime(item.updatedAt)}` },
        ]}
        actions={
          <>
            {removed ? (
              <Button variant="outline" disabled={replacementAlive} onClick={show('putBack')}>
                <Undo2Icon aria-hidden="true" />
                Đưa lại
              </Button>
            ) : (
              <Button variant="outline" onClick={show('edit')}>
                <PencilIcon aria-hidden="true" />
                Sửa
              </Button>
            )}
            <ActionMenu
              label="Thao tác khác"
              variant="page"
              groups={[
                removed
                  ? []
                  : [
                      { label: 'Chuyển chỗ', icon: FolderInputIcon, onSelect: show('move') },
                      { label: 'Gỡ', icon: PackageMinusIcon, onSelect: show('remove') },
                      { label: 'Thay', icon: ArrowRightLeftIcon, onSelect: show('replace') },
                      { label: 'Đổi chủ', icon: UserRoundIcon, onSelect: show('owner') },
                      { label: item.code ? 'Cấp mã mới' : 'Cấp mã', icon: HashIcon, onSelect: show('reissueCode') },
                    ],
                [{ label: 'Xoá', icon: Trash2Icon, destructive: true, onSelect: show('delete') }],
              ]}
            />
          </>
        }
      >
        {removed && (
          <Alert>
            <AlertDescription className="flex flex-col gap-1">
              <span>Đã gỡ ngày {formatDate(item.removedAt!)}.</span>
              {replacement.data && (
                <span>
                  Đã thay bằng{' '}
                  <Link to={`/w/${ws}/items/${replacement.data.id}`} className="font-medium underline underline-offset-4">
                    {replacement.data.name}
                  </Link>
                  .
                </span>
              )}
              {replacementAlive && <span>Món thay nó vẫn còn, nên chưa đưa lại được.</span>}
            </AlertDescription>
          </Alert>
        )}
      </RecordHeader>
      <UrlTabs
        tabs={[
          { value: 'info', label: 'Thông tin', content: <ItemInfo ws={ws} item={item} /> },
          { value: 'photos', label: 'Ảnh', content: <ItemPhotosTab ws={ws} item={item} /> },
          ...(slots.maintenance ? [{ value: 'maintenance', label: 'Bảo trì', content: slots.maintenance(ws, item) }] : []),
          { value: 'history', label: 'Lịch sử', content: <ItemHistoryTab ws={ws} item={item} /> },
        ]}
      />
      {removed ? (
        <PutBackItemDialog {...dialogProps('putBack')} />
      ) : (
        <>
          <ItemFormDialog mode="edit" {...dialogProps('edit')} />
          <MoveItemDialog {...dialogProps('move')} />
          <RemoveItemDialog {...dialogProps('remove')} />
          <ReplaceItemDialog {...dialogProps('replace')} />
          <ChangeOwnerDialog {...dialogProps('owner')} />
          <ReissueItemCodeDialog {...dialogProps('reissueCode')} />
        </>
      )}
      <DeleteItemDialog {...dialogProps('delete')} />
    </Stack>
  )
}

function Owner({ ws, id, name }: { ws: string; id: string; name: string | null | undefined }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <PersonAvatar name={name} size="sm" />
      của{' '}
      <Link to={`/w/${ws}/people/${id}`} className="font-medium text-foreground hover:underline">
        {name}
      </Link>
    </span>
  )
}

function ItemInfo({ ws, item }: { ws: string; item: ItemDetail }) {
  const defs = useFieldDefs(ws, 'ITEM', item.categoryId ?? '0').data ?? []
  return (
    <InfoGrid>
      <InfoCard title="Thông tin">
        <InfoList
          rows={[
            { label: 'Mã', value: item.code },
            { label: 'Ngày đặt', value: item.placedAt && formatDate(item.placedAt) },
            { label: 'Ngày gỡ', value: item.removedAt && formatDate(item.removedAt) },
            { label: 'Bảo hành', value: item.warrantyUntil ? <WarrantyLine warrantyUntil={item.warrantyUntil} /> : null },
            {
              label: 'Bảo trì',
              value:
                item.serviceEveryMonths != null ? (
                  <ServiceLine everyMonths={item.serviceEveryMonths} nextOn={item.nextServiceOn ?? null} />
                ) : null,
            },
            { label: 'Mô tả', value: item.description ? <span className="whitespace-pre-line">{item.description}</span> : null },
          ]}
        />
      </InfoCard>
      <InfoCard title="Mua và chi phí">
        <InfoList
          rows={[
            { label: 'Giá mua', value: item.purchasePrice != null ? <Price item={item} price={item.purchasePrice} /> : null },
            { label: 'Ngày mua', value: item.purchasedOn && formatDate(item.purchasedOn) },
            { label: 'Nơi mua', value: item.purchasedFrom },
            { label: 'Đã chi', value: <Spent ws={ws} itemId={item.id} /> },
          ]}
        />
      </InfoCard>
      {defs.length > 0 && (
        <InfoCard title="Mục tuỳ biến">
          <AttributeView defs={defs} values={item.attributes} />
        </InfoCard>
      )}
    </InfoGrid>
  )
}

/** Giá mua là tiền của cả dòng (spec Đợt 12, C1); nhiều cái thì kèm giá một cái. */
function Price({ item, price }: { item: ItemDetail; price: string }) {
  return (
    <span className="tabular-nums">
      {formatMoney(price)}
      {item.quantity > 1 && price !== '0' && (
        <span className="text-muted-foreground">{` (≈ ${formatMoney(perUnit(price, item.quantity))}/${item.unit ?? 'cái'})`}</span>
      )}
    </span>
  )
}

/** Tiền đã chi cho món, mọi lúc, chia theo loại. Chỉ có tiền mua thì không chia: dòng Giá mua đã nói. */
function Spent({ ws, itemId }: { ws: string; itemId: string }) {
  const { data: spent, isError } = useItemCosts(ws, itemId)
  if (!spent) return isError ? <span className="text-muted-foreground">Không tải được</span> : '…'
  if (spent.total === '0') return '—'
  const parts = COST_KINDS.filter(({ kind }) => spent[kind] !== '0')
  const onlyPurchase = parts.length === 1 && parts[0].kind === 'purchase'
  return (
    <span className="tabular-nums">
      <span className="font-medium">{formatMoney(spent.total)}</span>
      {!onlyPurchase && (
        <span className="text-muted-foreground">{` (${parts.map(({ kind, label }) => `${label}\u00a0${formatMoney(spent[kind])}`).join(', ')})`}</span>
      )}
    </span>
  )
}

function WarrantyLine({ warrantyUntil }: { warrantyUntil: string }) {
  const { text, tone } = warrantyLine(warrantyUntil, todayInBusinessZone())
  return <ToneBadge tone={tone}>{text}</ToneBadge>
}

/** "Bảo trì mỗi N tháng · lần tới …"; hạn đã tới hoặc đã qua thì phần "lần tới" mang màu cảnh báo. */
function ServiceLine({ everyMonths, nextOn }: { everyMonths: number; nextOn: string | null }) {
  return (
    <span>
      {`Bảo trì mỗi ${everyMonths} tháng · `}
      {nextOn && <ToneBadge tone={nextOn <= todayInBusinessZone() ? 'warning' : 'neutral'}>{`lần tới ${formatDate(nextOn)}`}</ToneBadge>}
    </span>
  )
}
