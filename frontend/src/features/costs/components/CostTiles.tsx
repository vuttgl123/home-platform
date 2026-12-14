import { TONE_FILL } from '@/components/data/tones'
import { Card } from '@/components/ui/card'
import { formatMoney } from '@/lib/money'

import { COST_KINDS, WORK_COST_KIND } from '../labels'
import type { CostAmounts } from '../types'

/**
 * Tổng của kỳ và phần của từng loại. Một khối chứ không phải bốn ô rời: ba số sau cộng lại thành số đầu. Điện thoại
 * thì xếp thành bốn dòng, để số hàng tỷ không bị cắt. Chấm màu cũng là chú giải của biểu đồ.
 * @param period kỳ của các con số, viết ngay cạnh tổng: trên điện thoại ô chọn kỳ nằm trong tấm bộ lọc
 * @param totals `undefined` khi đang tải
 */
export function CostTiles({ period, totals }: { period: string; totals: CostAmounts | undefined }) {
  const amount = (value?: string | null) => (value == null ? '…' : formatMoney(value))
  const hasWork = Number(totals?.operation ?? 0) > 0
  return (
    <Card className="p-0">
      <ul aria-label="Đã chi trong kỳ" className={`grid divide-y lg:divide-x lg:divide-y-0 ${hasWork ? 'lg:grid-cols-[1.4fr_repeat(4,1fr)]' : 'lg:grid-cols-[1.4fr_1fr_1fr_1fr]'}`}>
        <li className="flex items-baseline justify-between gap-4 px-4 py-3 lg:flex-col lg:justify-center lg:gap-1">
          <span className="text-sm text-muted-foreground">{`Tổng ${period}`}</span>{' '}
          <span className="text-2xl font-semibold tracking-tight tabular-nums">{amount(totals?.total)}</span>
        </li>
        {(hasWork ? [...COST_KINDS, WORK_COST_KIND] : COST_KINDS).map(({ kind, label, tone }) => (
          <li key={kind} className="flex items-baseline justify-between gap-4 px-4 py-3 lg:flex-col lg:justify-center lg:gap-1">
            <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
              <span aria-hidden="true" className="size-2 rounded-full" style={{ backgroundColor: TONE_FILL[tone] }} />
              {label}
            </span>{' '}
            <span className="font-medium tabular-nums lg:text-lg">{amount(totals?.[kind])}</span>
          </li>
        ))}
      </ul>
    </Card>
  )
}
