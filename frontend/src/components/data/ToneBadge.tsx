import { cn } from 'cn'
import type { ReactNode } from 'react'

import { Badge } from '@/components/ui/badge'

import { TONE_BADGE, type Tone } from './tones'

/**
 * Nhãn trạng thái hay hành động với một chấm màu theo nghĩa; chỉ điều cần chú ý có cả nền màu
 * (`TONE_BADGE`). Chữ của nhãn vẫn nói đủ nghĩa; màu chỉ giúp nhận ra nhanh hơn.
 */
export function ToneBadge({ tone, children, className }: { tone: Tone; children: ReactNode; className?: string }) {
  return (
    <Badge data-tone={tone} className={cn('h-auto min-h-5 max-w-full justify-start border-transparent leading-snug whitespace-normal wrap-anywhere', TONE_BADGE[tone].box, className)}>
      <span aria-hidden="true" className={cn('size-1.5 shrink-0 rounded-full', TONE_BADGE[tone].dot)} />
      {children}
    </Badge>
  )
}
