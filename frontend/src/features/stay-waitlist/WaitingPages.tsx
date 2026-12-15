import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'

import { ButtonLink } from '@/components/common/ButtonLink'
import { CursorListView } from '@/components/data/CursorListView'
import { MetadataList } from '@/components/data/MetadataList'
import { RowList } from '@/components/data/RowList'
import { ToneBadge } from '@/components/data/ToneBadge'
import { CheckField } from '@/components/form/CheckField'
import { TextField } from '@/components/form/TextField'
import { PageHeader } from '@/components/page/PageHeader'
import { RecordView } from '@/components/page/RecordView'
import { Section } from '@/components/page/Section'
import { Stack } from '@/components/page/Stack'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { usePlace } from '@/features/places'
import { PersonField } from '@/features/room-operations'
import { WorkPlaceFilter } from '@/features/work'
import { todayInBusinessZone } from '@/lib/dates'
import { formatDate, formatDateTime } from '@/lib/format'
import { isId } from '@/lib/ids'

import { useWaitingMatches, useWaitingNeed, useWaitingNeeds, type WaitingChange, type WaitingDetails } from './api'
import { availability, channels, dates, eventLabels, outcomes, statusLabel, useWaitingClock } from './labels'
import { WaitingActionDialog, WaitingIntakeDialog, type Selection } from './WaitingDialogs'

const link = 'inline-flex min-h-8 items-center text-primary underline-offset-4 hover:underline'
const root = (ws: string) => `/w/${ws}/stay-waitlist`

export function WaitingListPage() {
  const { workspaceId: ws = '' } = useParams()
  const [params, setParams] = useSearchParams()
  const roomParam = params.get('room')
  const areaParam = params.get('area')
  const typeParam = params.get('type')
  const roomId = isId(roomParam) ? roomParam : undefined
  const areaId = isId(areaParam) ? areaParam : undefined
  const relevantPlace = usePlace(ws, roomId ?? areaId)
  const from = params.get('from') ?? ''
  const through = params.get('through') ?? ''
  const invalidRange = Boolean(from && through && through < from)
  const due = params.get('due') === '1'
  const [owner, setOwner] = useState<Selection | null>(null)
  const [ownerFilter, setOwnerFilter] = useState(false)
  const history = params.get('history') === '1'
  const now = useWaitingClock()
  const today = todayInBusinessZone(new Date(now))
  const list = useWaitingNeeds(ws, { roomId, areaId, ownerId: owner?.id, from: from || undefined, through: through || undefined, due, history }, !invalidRange)
  const creating = params.get('new') === '1'
  function update(key: string, value?: string | null) {
    setParams((before) => {
      const next = new URLSearchParams(before)
      if (value) next.set(key, value)
      else next.delete(key)
      return next
    })
  }
  return <Stack>
    <PageHeader title="Danh sách chờ xếp chỗ" description={relevantPlace.data ? `Nhu cầu phù hợp phạm vi ${relevantPlace.data.name}` : undefined}
      actions={<Button onClick={() => update('new', '1')}>Ghi nhu cầu</Button>} />
    <div className="flex flex-wrap items-end gap-3">
      {roomId && <Button variant="outline" onClick={() => update('room')}>Bỏ lọc phòng {relevantPlace.data?.name ?? 'đang xét'}</Button>}
      <WorkPlaceFilter ws={ws} id={areaId} onChange={(value) => update('area', value)} />
      <Button variant="outline" aria-expanded={ownerFilter} onClick={() => setOwnerFilter((open) => !open)}>{owner?.name ?? 'Lọc người theo dõi'}</Button>
      <TextField type="date" label="Kỳ ở từ" value={from} onChange={(event) => update('from', event.target.value)} />
      <TextField type="date" label="Kỳ ở đến" value={through} onChange={(event) => update('through', event.target.value)} />
      <CheckField label="Đến hạn liên hệ hoặc phản hồi" checked={due} onChange={(checked) => update('due', checked ? '1' : undefined)} />
      <CheckField label="Hiện hồ sơ đã kết thúc" checked={history} onChange={(checked) => update('history', checked ? '1' : undefined)} />
    </div>
    {ownerFilter && <div className="max-w-sm"><PersonField ws={ws} label="Người theo dõi hoặc nhận ca" value={owner} onChange={setOwner} /></div>}
    {invalidRange ? <Alert variant="destructive"><AlertDescription>Ngày cuối bộ lọc phải từ ngày đầu trở đi.</AlertDescription></Alert> : <CursorListView list={list} empty="Chưa có nhu cầu chờ trong phạm vi này">
      {(rows) => <RowList>{rows.map(({ need, activeOffer, roomAvailability }) => <li key={need.id} className="min-w-0 space-y-1 px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <Link className={link} to={`${root(ws)}/${need.id}${roomId ? `?room=${roomId}` : ''}`}>{need.personName}</Link>
          <ToneBadge tone={need.status === 'PLACED' ? 'success' : need.status === 'INCOMPLETE' ? 'warning' : 'info'}>{statusLabel(need, activeOffer, now)}</ToneBadge>
          {roomAvailability && <ToneBadge tone={roomAvailability === 'READY' ? 'success' : 'neutral'}>{availability[roomAvailability]}</ToneBadge>}
          {need.status === 'WAITING' && need.criteria.startsOn && need.criteria.startsOn < today && roomAvailability !== 'PAST_START'
            && <ToneBadge tone="warning">Cần xác nhận lại ngày nhận</ToneBadge>}
        </div>
        <MetadataList items={[dates(need.criteria), need.rootPlaceName, need.placeTypeName, `Theo dõi ${need.ownerName}`,
          need.proposedOwnerName ? `Chờ ${need.proposedOwnerName} tiếp nhận` : null,
          activeOffer?.outcome === 'OPEN' ? `Hạn phản hồi ${formatDateTime(activeOffer.deadlineAt)}` : need.criteria.reviewAt ? `Hẹn liên hệ ${formatDateTime(need.criteria.reviewAt)}` : null]} />
      </li>)}</RowList>}
    </CursorListView>}
    {creating && (!(roomId || areaId) || !relevantPlace.isPending) && <WaitingIntakeDialog ws={ws} initialRoot={relevantPlace.data ? { id: relevantPlace.data.id, name: relevantPlace.data.name } : null}
      initialStart={params.get('from') ?? undefined} initialEnd={params.get('through') ?? undefined}
      initialType={isId(typeParam) ? typeParam : undefined} onClose={() => update('new')} />}
  </Stack>
}

export function WaitingNeedPage() {
  const { workspaceId: ws = '', id } = useParams()
  const [params] = useSearchParams()
  const roomParam = params.get('room')
  const room = usePlace(ws, isId(roomParam) ? roomParam : undefined)
  const result = useWaitingNeed(ws, id)
  return <RecordView id={id} query={result} notFound={{ description: 'Nhu cầu chờ này không có trong không gian.', homeHref: root(ws) }}>
    {(detail) => <NeedView key={detail.entry.need.id} ws={ws} detail={detail} reload={() => { void result.refetch() }}
      selectedRoom={room.data ? { id: room.data.id, name: room.data.name } : undefined} />}
  </RecordView>
}

function NeedView({ ws, detail, reload, selectedRoom }: { ws: string; detail: WaitingDetails; reload: () => void; selectedRoom?: Selection }) {
  const { need, activeOffer } = detail.entry
  const [dialog, setDialog] = useState<{ action: WaitingChange['action']; room?: Selection } | null>(null)
  const now = useWaitingClock()
  const isOpen = need.status === 'WAITING' || need.status === 'OFFERED' || need.status === 'INCOMPLETE'
  const defaultAction: WaitingChange['action'] = need.status === 'WAITING' ? 'OFFER' : need.status === 'INCOMPLETE' ? 'EDIT'
    : !isOpen ? 'REOPEN' : activeOffer?.outcome === 'ACCEPTED' ? 'BOOK' : activeOffer && Date.parse(activeOffer.deadlineAt) <= now ? 'EXPIRE' : 'ACCEPT'
  const newest = detail.events[0]
  return <Stack>
    <PageHeader title={`Nhu cầu chờ của ${need.personName}`} description={dates(need.criteria)} actions={<>
      <ButtonLink variant="outline" to={`${root(ws)}${selectedRoom ? `?room=${selectedRoom.id}` : ''}`}>Về danh sách chờ</ButtonLink>
      <Button onClick={() => setDialog({ action: defaultAction, room: selectedRoom })}>{isOpen ? 'Cập nhật nhu cầu' : 'Mở lại nhu cầu'}</Button>
    </>} />
    {newest?.action === 'BOOK_UNAVAILABLE' && <Alert variant="warning"><AlertDescription>{newest.note}</AlertDescription></Alert>}
    <Section title="Nhu cầu và người theo dõi">
      <div><ToneBadge tone={need.status === 'PLACED' ? 'success' : 'info'}>{statusLabel(need, activeOffer, now)}</ToneBadge></div>
      <MetadataList items={[need.rootPlaceName, need.placeTypeName, `Theo dõi ${need.ownerName}`,
        need.proposedOwnerName ? `Chờ ${need.proposedOwnerName} tiếp nhận` : null,
        need.criteria.channel ? channels[need.criteria.channel] : null,
        need.criteria.reviewAt && isOpen ? `Hẹn liên hệ ${formatDateTime(need.criteria.reviewAt)}` : null,
        need.priorityAt ? `Đủ thông tin từ ${formatDateTime(need.priorityAt)}` : null]} />
      {need.criteria.requiredNote && <p className="whitespace-pre-wrap break-words text-sm"><strong>Điều kiện bắt buộc</strong> · {need.criteria.requiredNote}</p>}
      {need.criteria.preferredNote && <p className="whitespace-pre-wrap break-words text-sm"><strong>Mong muốn ưu tiên</strong> · {need.criteria.preferredNote}</p>}
      {need.occupancyId && <Link className={link} to={`/w/${ws}/stays/${need.occupancyId}`}>Mở lượt cư trú đã xếp</Link>}
    </Section>
    {need.status === 'WAITING' && <MatchingRooms ws={ws} id={need.id} onOffer={(room) => setDialog({ action: 'OFFER', room })} />}
    {detail.offers.length > 0 && <Section title="Các phương án đã đề nghị">
      <RowList>{detail.offers.map((offer) => <li key={offer.id} className="min-w-0 space-y-1 px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-2"><Link className={link} to={`/w/${ws}/places/${offer.placeId}`}>{offer.placeName}</Link>
          <ToneBadge tone={offer.outcome === 'BOOKED' ? 'success' : 'neutral'}>{outcomes[offer.outcome]}</ToneBadge></div>
        <MetadataList items={[`${formatDate(offer.startsOn)} – ${formatDate(offer.endsOn)}`, channels[offer.channel],
          `Đề nghị ${formatDateTime(offer.offeredAt)}`, `Hạn ${formatDateTime(offer.deadlineAt)}`,
          offer.respondedAt ? `Phản hồi ${formatDateTime(offer.respondedAt)}` : null]} />
      </li>)}</RowList>
    </Section>}
    <Section title="Lịch sử nhu cầu">
      <RowList>{detail.events.map((event) => <li key={event.id} className="min-w-0 space-y-1 px-4 py-2.5">
        <h3 className="text-sm font-medium">{eventLabels[event.action] ?? event.action}</h3>
        <p className="whitespace-pre-wrap break-words text-sm">{event.note}</p>
        <MetadataList items={[event.actorName, formatDateTime(event.at)]} />
        {event.occupancyId && <Link className={link} to={`/w/${ws}/stays/${event.occupancyId}`}>Lượt cư trú liên quan</Link>}
      </li>)}</RowList>
    </Section>
    {dialog && <WaitingActionDialog ws={ws} detail={detail} initialAction={dialog.action} initialRoom={dialog.room}
      onClose={() => setDialog(null)} onReload={() => { setDialog(null); reload() }} />}
  </Stack>
}

function MatchingRooms({ ws, id, onOffer }: { ws: string; id: string; onOffer: (room: Selection) => void }) {
  const list = useWaitingMatches(ws, id, true)
  return <Section title="Phòng theo kỳ ở yêu cầu">
    <CursorListView list={list} empty="Chưa tìm thấy phòng có suất trong toàn bộ kỳ ở">
      {(rows) => <RowList>{rows.map((room) => {
        const restriction = room.suspensions?.find((hold) => hold.restriction === 'BLOCKED') ?? room.suspensions?.[0]
        const blocked = Boolean(room.needsPrep || restriction)
        return <li key={room.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5">
          <div><Link className={link} to={`/w/${ws}/places/${room.id}`}>{room.name}</Link>
            <MetadataList items={[room.free == null ? 'Cần kiểm tra sức chứa' : `${room.free} suất theo sức chứa`,
              restriction ? restriction.restriction === 'BLOCKED' ? 'Tạm ngưng xếp chỗ' : 'Chờ xác nhận mở lại' : null,
              room.needsPrep ? 'Còn điều kiện bàn giao' : null]} /></div>
          <Button variant="outline" size="sm" disabled={blocked} onClick={() => onOffer({ id: room.id, name: room.name })}>Ghi đề nghị</Button>
        </li>
      })}</RowList>}
    </CursorListView>
  </Section>
}
