import { useEffect } from 'react'
import { useLocation } from 'react-router'

import { ListSkeleton } from '@/components/feedback/ListSkeleton'
import { Section } from '@/components/page/Section'
import { useOperationAnchor } from '@/lib/operation-navigation'
import { scrollAndFollow } from '@/lib/scroll'

import { HANDOVERS_ANCHOR } from '../labels'
import { useHandovers } from '../queries'
import type { Handover, Stay } from '../types'
import { HandoverCard } from './HandoverCard'

/** Thứ tự trên trang: biên bản nhận rồi trả; bản đã xác nhận trước nháp của cùng loại. */
const ORDER = (handover: Handover) => (handover.kind === 'CHECK_IN' ? 0 : 2) + (handover.status === 'CONFIRMED' ? 0 : 1)

/** Phần "Biên bản" của trang lượt (spec Đợt 13, mục 5): biên bản nhận, trả, nháp, chênh lệch và theo dõi. */
export function HandoverSection({ ws, stay }: { ws: string; stay: Stay }) {
  const handovers = useHandovers(ws, stay.id)
  const { hash } = useLocation()
  useOperationAnchor(handovers.data ?? [])
  const hasHandovers = Boolean(handovers.data?.length)
  useEffect(() => {
    if (hash === `#${HANDOVERS_ANCHOR}` && hasHandovers) return scrollAndFollow(HANDOVERS_ANCHOR)
  }, [hash, hasHandovers])
  if (!handovers.data) return handovers.error ? null : <ListSkeleton rows={2} />
  if (handovers.data.length === 0) {
    // Dòng ghi theo ngày và lượt chờ nhận chưa có gì để xem; lượt đã nhận không biên bản thì nói rõ.
    return stay.stage === 'ACTIVE' || stay.stage === 'ENDED' ? (
      <p className="text-sm text-muted-foreground">Lượt này chưa có biên bản.</p>
    ) : null
  }
  return (
    <Section id={HANDOVERS_ANCHOR} title="Biên bản bàn giao" className="gap-4">
      {[...handovers.data]
        .sort((a, b) => ORDER(a) - ORDER(b))
        .map((handover) => (
          <div key={handover.id} id={`handover-${handover.id}`} tabIndex={-1} className="scroll-mt-20"><HandoverCard ws={ws} stay={stay} handover={handover} /></div>
        ))}
    </Section>
  )
}
