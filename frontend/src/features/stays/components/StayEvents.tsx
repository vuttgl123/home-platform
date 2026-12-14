import { InfoCard } from '@/components/page/InfoCard'
import { formatDate, formatDateTime } from '@/lib/format'

import { EVENT_LABEL, formatRange } from '../labels'
import { useStayEvents } from '../queries'
import type { StayEvent } from '../types'

/** Nhật ký của một lượt (spec Đợt 13, H11), cũ nhất trước: thao tác, lúc làm, kế hoạch trước và sau, lý do. */
export function StayEvents({ ws, stayId }: { ws: string; stayId: string }) {
  const events = useStayEvents(ws, stayId)
  return (
    <InfoCard title="Nhật ký">
      {events.data && events.data.length === 0 ? (
        <p className="text-sm text-muted-foreground">Chưa có thao tác nào.</p>
      ) : (
        <ol className="flex flex-col gap-3 text-sm">
          {events.data?.map((event) => (
            <li key={event.id} className="flex flex-col gap-0.5 border-l-2 border-border pl-3">
              <span className="flex flex-wrap items-baseline gap-x-2">
                <span className="font-medium">{EVENT_LABEL[event.kind]}</span>
                <span className="text-xs text-muted-foreground tabular-nums">{formatDateTime(event.createdAt)}</span>
              </span>
              <EventChange event={event} />
              {event.reason && <span className="text-muted-foreground">{event.reason}</span>}
              {event.reviewOn && <span className="text-muted-foreground">Xem lại {formatDate(event.reviewOn)}</span>}
              {typeof event.detail?.overCapacityReason === 'string' && (
                <span className="text-warning-foreground">Vượt sức chứa: {event.detail.overCapacityReason}</span>
              )}
            </li>
          ))}
        </ol>
      )}
    </InfoCard>
  )
}

/** Kế hoạch hay ngày trước và sau thao tác; đổi chỗ thì kèm tên chỗ cũ và chỗ mới. */
function EventChange({ event }: { event: StayEvent }) {
  const before = formatRange(event.fromStart, event.fromEnd)
  const after = formatRange(event.toStart, event.toEnd)
  const moved = event.fromPlaceId != null && event.fromPlaceId !== event.placeId
  if (!before && !after && !moved) return null
  return (
    <span className="tabular-nums">
      {moved && `${event.fromPlaceName} → ${event.placeName} · `}
      {before && after ? `${before} → ${after}` : (after ?? before)}
    </span>
  )
}
