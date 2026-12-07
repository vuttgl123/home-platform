import { cn } from 'cn'
import type { ReactNode } from 'react'

import { Badge } from '@/components/ui/badge'

import { TONE_CLASS, type Tone } from './tones'

/**
 * Nhãn trạng thái hay hành động có màu theo nghĩa, kèm một chấm màu để dễ quét mắt. Chữ của nhãn
 * vẫn nói đủ nghĩa; màu chỉ giúp nhận ra nhanh hơn.
 */
export function ToneBadge({ tone, children, className }: { tone: Tone; children: ReactNode; className?: string }) {
  return (
    <Badge data-tone={tone} className={cn('border-transparent', TONE_CLASS[tone], className)}>
      <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-current opacity-80" />
      {children}
    </Badge>
  )
}
