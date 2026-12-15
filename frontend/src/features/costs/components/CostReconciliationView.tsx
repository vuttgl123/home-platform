import { useInfiniteQuery, useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'

import { media, registry, unwrap, workspaceHeaders, type ApiError, type Present, type RegistrySchemas } from '@/api'
import { LoadMoreButton } from '@/components/data/LoadMoreButton'
import { MetadataList } from '@/components/data/MetadataList'
import { RowList } from '@/components/data/RowList'
import { ToneBadge } from '@/components/data/ToneBadge'
import { EmptyNote } from '@/components/feedback/EmptyState'
import { ErrorState } from '@/components/feedback/ErrorState'
import { ListSkeleton } from '@/components/feedback/ListSkeleton'
import { InfoCard, InfoList } from '@/components/page/InfoCard'
import { Section } from '@/components/page/Section'
import { Button } from '@/components/ui/button'
import { ExportButton } from '@/features/exports'
import { formatDate, formatNumber } from '@/lib/format'
import { formatMoney } from '@/lib/money'
import { reviewLabels } from '@/lib/repair-cost-review'

import type { CostScope } from '../types'

type Report = RegistrySchemas['CostReconciliation']
type Row = Present<NonNullable<Report['items']>[number], 'id' | 'placeId' | 'placeName' | 'title' | 'day'>
const REFRESH = { refreshAfterWrites: true }
const recordedAmount = (value: string | null | undefined) => value == null ? 'Chưa ghi' : formatMoney(value)
const rowKey = (row: Row) => `${row.workId ? 'work' : 'maintenance'}-${row.id}`

export function CostReconciliationView({ ws, scope }: { ws: string; scope: CostScope }) {
  const result = useInfiniteQuery({
    queryKey: ['costs', ws, 'reconciliation', scope], initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam }) => unwrap(registry.GET('/costs/reconciliation', {
      params: { header: workspaceHeaders(ws), query: {
        from: scope.from, to: scope.to, rootId: scope.rootId ?? undefined, categoryId: scope.categoryId ?? undefined, limit: 25, cursor: pageParam,
      } },
    })),
    getNextPageParam: (last) => last.nextCursor ?? undefined, meta: REFRESH,
  })
  if (result.isPending) return <ListSkeleton />
  if (result.isError && !result.data) return <ErrorState error={result.error as ApiError} onRetry={() => void result.refetch()} />
  const pages = result.data?.pages ?? []
  const totals = pages[0]?.totals
  const seen = new Set<string>()
  const uniquePages = pages.map((page) => ((page.items ?? []) as Row[]).filter((row) => {
    const key = rowKey(row)
    if (seen.has(key)) return false
    seen.add(key)
    return true
  }))
  return <Section title="Đối soát công việc và bảo trì"
    actions={<ExportButton ws={ws} kind="costReconciliation" label="Tải Excel đối soát" query={{
      from: scope.from, to: scope.to, rootId: scope.rootId ?? undefined, categoryId: scope.categoryId ?? undefined,
    }} />}>
    <InfoCard title="Tổng trong kỳ">
      <p className="text-sm text-muted-foreground">Theo ngày thực chi. Khoản chỉ có dự toán dùng ngày cập nhật chi phí gần nhất.</p>
      <InfoList rows={[
        { label: 'Dự toán công việc', value: recordedAmount(totals?.estimate) },
        { label: 'Thực chi công việc và bảo trì', value: recordedAmount(totals?.actual) },
        { label: 'Số khoản', value: formatNumber(totals?.count ?? 0) },
      ]} />
    </InfoCard>
    {totals?.count ? <>
      <RowList>{uniquePages.map((rows, index) => <ReconciliationRows ws={ws} key={index} rows={rows} />)}</RowList>
      {result.isFetchNextPageError && <p role="status" className="text-sm text-destructive">Chưa tải được trang kế tiếp.</p>}
      {result.hasNextPage && <LoadMoreButton isLoading={result.isFetchingNextPage} onClick={() => void result.fetchNextPage()} />}
    </> : <EmptyNote>Chưa có khoản đối soát trong kỳ này.</EmptyNote>}
  </Section>
}

function ReconciliationRows({ ws, rows }: { ws: string; rows: Row[] }) {
  const workIds = rows.flatMap((row) => row.workId && row.actual != null ? [row.workId] : [])
  const status = useQuery({
    queryKey: ['media', ws, 'work-cost-evidence', workIds], enabled: workIds.length > 0,
    queryFn: () => unwrap(media.GET('/attachments/work-cost-evidence', {
      params: { header: workspaceHeaders(ws), query: { workIds } },
    })), meta: REFRESH,
  })
  const hasEvidence = new Set(status.data ?? [])
  return rows.map((row) => {
    const maintenance = row.itemId && row.maintenanceId ? `/w/${ws}/items/${row.itemId}?tab=maintenance#maintenance-${row.maintenanceId}` : null
    const work = row.workId ? `/w/${ws}/work/${row.workId}${row.repairReview ? '#sua-thue-ngoai' : ''}` : null
    const target = work ?? maintenance
    return <li key={rowKey(row)} className="grid min-w-0 gap-2 px-4 py-4 sm:grid-cols-[minmax(0,1fr)_max-content] sm:gap-x-5">
      <div className="min-w-0 space-y-1">
        <h3 className="record-title">{target ? <Link className="text-primary underline-offset-4 hover:underline" to={target}>{row.title}</Link> : row.title}</h3>
        <MetadataList items={[row.placeName, formatDate(row.day)]} />
        {work && maintenance && <Link className="inline-flex min-h-7 text-sm text-primary underline-offset-4 hover:underline" to={maintenance}>Mở khoản bảo trì</Link>}
      </div>
      <InfoList className="gap-y-1 [&_dd]:text-end [&_dd]:tabular-nums" rows={[
        { label: 'Dự toán', value: recordedAmount(row.estimate) },
        { label: 'Thực chi', value: <span className="font-medium">{recordedAmount(row.actual)}</span> },
        ...(row.repairReview ? [
          { label: 'Mức đã duyệt', value: recordedAmount(row.approvedAmount) },
          { label: 'Thực chi trừ mức duyệt', value: recordedAmount(row.actualMinusApproved) },
        ] : []),
      ]} />
      {row.repairReview && <div><ToneBadge tone={row.repairReview === 'RECONCILED' ? 'success' : 'warning'}>{reviewLabels[row.repairReview]}</ToneBadge></div>}
      {row.actual != null && <div>{!work ? <ToneBadge tone="neutral">Chưa gắn công việc</ToneBadge>
        : status.isError ? <Button variant="ghost" size="sm" onClick={() => void status.refetch()}>Thử tải lại chứng từ</Button>
        : status.isPending || !row.workId ? <span className="text-sm text-muted-foreground">Đang kiểm tra chứng từ…</span>
        : hasEvidence.has(row.workId) ? <ToneBadge tone="success">{row.repairReview ? 'Có ảnh chứng từ' : 'Có chứng từ'}</ToneBadge>
        : <Link to={work} className="w-fit underline-offset-4 hover:underline">
          <ToneBadge tone="warning">{row.repairReview ? 'Chưa đính kèm ảnh chứng từ' : 'Thiếu chứng từ'}</ToneBadge></Link>}
      </div>}
    </li>
  })
}
