import { DataTable, type Column } from '@/components/data/DataTable'
import { RowLink } from '@/components/data/RowLink'
import { Card } from '@/components/ui/card'

import { periodLabel } from '../labels'
import type { CostBucket } from '../types'
import { amountColumns } from './amountColumns'
import { CostChart } from './CostChart'

/**
 * Biểu đồ theo tháng hay năm, và bảng đủ từng kỳ, mới nhất trước.
 * @param yearUrl trang xem từng tháng của một năm; có khi các dòng là năm
 */
export function CostTimelineView({ buckets, yearUrl }: { buckets: CostBucket[]; yearUrl: ((year: string) => string) | null }) {
  const columns: Column<CostBucket & { id: string }>[] = [
    {
      header: yearUrl ? 'Năm' : 'Tháng',
      phone: 'title',
      className: 'tabular-nums',
      cell: ({ period }) => (yearUrl ? <RowLink to={yearUrl(period)}>{periodLabel(period)}</RowLink> : periodLabel(period)),
    },
    ...amountColumns<CostBucket & { id: string }>(buckets.some((bucket) => Number(bucket.operation ?? 0) > 0)),
  ]
  return (
    <div className="flex flex-col gap-4">
      <Card className="p-4">
        <CostChart buckets={buckets} />
      </Card>
      <DataTable
        label={yearUrl ? 'Chi phí theo năm' : 'Chi phí theo tháng'}
        columns={columns}
        rows={buckets.map((bucket) => ({ ...bucket, id: bucket.period })).reverse()}
      />
    </div>
  )
}
