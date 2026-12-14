import { Bar, BarChart, BarStack, XAxis, YAxis } from 'recharts'

import { TONE_FILL } from '@/components/data/tones'
import { ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart'
import { formatMoney, formatMoneyShort } from '@/lib/money'

import { COST_KINDS, periodLabel, WORK_COST_KIND } from '../labels'
import type { CostBucket } from '../types'

const config = Object.fromEntries([...COST_KINDS, WORK_COST_KIND].map(({ kind, label, tone }) => [kind, { label, color: TONE_FILL[tone] }])) satisfies ChartConfig

/**
 * Cột chồng ba loại chi theo tháng hay năm. Chỉ để nhìn: nơi dùng có số chính xác ở dạng chữ. Tổng hàng tỷ vẫn nằm
 * trong khoảng `number` giữ đúng từng đồng, nên đổi sang số để vẽ là an toàn.
 */
export function CostChart({ buckets }: { buckets: CostBucket[] }) {
  const data = buckets.map(({ period, purchase, repair, service, operation, total }) => ({
    label: period.length > 4 ? `${period.slice(5)}/${period.slice(2, 4)}` : period,
    title: `${periodLabel(period)}: ${formatMoney(total)}`,
    purchase: Number(purchase),
    repair: Number(repair),
    service: Number(service),
    operation: Number(operation ?? 0),
  }))
  return (
    <ChartContainer config={config} aria-hidden="true" className="aspect-auto h-56 w-full">
      <BarChart data={data} margin={{ left: 0, right: 8, top: 8, bottom: 0 }}>
        <XAxis dataKey="label" tickLine={false} axisLine={false} interval="preserveStartEnd" />
        <YAxis width={56} tickLine={false} axisLine={false} tickFormatter={formatMoneyShort} />
        <ChartTooltip
          content={
            <ChartTooltipContent formatValue={(value) => formatMoney(Number(value))} labelFormatter={(_, payload) => payload[0]?.payload.title} />
          }
        />
        <ChartLegend itemSorter={null} content={<ChartLegendContent />} />
        {/* Bo góc cả chồng chứ không bo một loại: loại nằm trên cùng mỗi tháng một khác. */}
        <BarStack stackId="cost" radius={[4, 4, 0, 0]}>
          {(data.some((bucket) => bucket.operation > 0) ? [...COST_KINDS, WORK_COST_KIND] : COST_KINDS).map(({ kind }) => (
            <Bar key={kind} dataKey={kind} fill={`var(--color-${kind})`} maxBarSize={48} isAnimationActive={false} />
          ))}
        </BarStack>
      </BarChart>
    </ChartContainer>
  )
}
