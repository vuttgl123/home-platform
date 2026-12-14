import { WalletIcon } from 'lucide-react'
import { useParams, useSearchParams } from 'react-router'

import { FilterBar } from '@/components/data/FilterBar'
import { FilterSelect, type Option } from '@/components/data/FilterSelect'
import { FilterTabs } from '@/components/data/FilterTabs'
import { EmptyState } from '@/components/feedback/EmptyState'
import { ErrorState } from '@/components/feedback/ErrorState'
import { ListSkeleton } from '@/components/feedback/ListSkeleton'
import { PageHeader } from '@/components/page/PageHeader'
import { Stack } from '@/components/page/Stack'
import { Trail } from '@/components/page/Trail'
import { CategoryFilter } from '@/features/catalog'
import { BuildingFilter, usePlace } from '@/features/places'
import { WorkPlaceFilter } from '@/features/work'
import { todayInBusinessZone } from '@/lib/dates'
import { formatNumber } from '@/lib/format'
import { formatMoney } from '@/lib/money'

import { CostItemsView } from '../components/CostItemsView'
import { CostPlacesView } from '../components/CostPlacesView'
import { CostReconciliationView } from '../components/CostReconciliationView'
import { CostTiles } from '../components/CostTiles'
import { CostTimelineView } from '../components/CostTimelineView'
import { COST_TABS, periodRange, readCostFilter, writeCostFilter, type CostFilter, type CostPeriodChoice } from '../costFilter'
import { choiceLabel, HOW_TO_RECORD_COSTS } from '../labels'
import { useCostTimeline } from '../queries'
import type { CostScope, CostTimeline } from '../types'

/**
 * Trang `/w/:workspaceId/costs` (spec Đợt 12, C9): tiền đã chi của một kỳ, xem theo thời gian, theo địa điểm, theo món.
 * Mọi lựa chọn nằm trên URL. Đổi bộ lọc thì thay URL hiện tại; đi sâu vào một địa điểm là một liên kết, nên nút quay
 * lại của trình duyệt đi lên một cấp.
 */
export function CostsPage() {
  const { workspaceId: ws = '' } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const filter = readCostFilter(searchParams)
  const today = todayInBusinessZone()
  const scope: CostScope = { ...periodRange(filter.period, today), rootId: filter.rootId, categoryId: filter.categoryId }
  const timeline = useCostTimeline(ws, scope)
  const root = usePlace(ws, filter.rootId ?? undefined).data

  const update = (change: Partial<CostFilter>) => setSearchParams(writeCostFilter({ ...filter, ...change }), { replace: true })
  const url = (change: Partial<CostFilter>) => {
    const query = writeCostFilter({ ...filter, ...change }).toString()
    return query ? `/w/${ws}/costs?${query}` : `/w/${ws}/costs`
  }

  return (
    <Stack>
      <PageHeader title="Chi phí" description="Tiền mua, bảo trì và chi phí xử lý công việc." />
      <FilterBar
        activeCount={[filter.period !== '12m', filter.rootId, filter.categoryId].filter(Boolean).length}
        onClear={() => update({ period: '12m', rootId: null, categoryId: null })}
      >
        <FilterSelect
          label="Kỳ"
          any="12 tháng gần nhất"
          options={periodOptions(filter.period, Number(today.slice(0, 4)))}
          value={filter.period === '12m' ? null : filter.period}
          onChange={(period) => update({ period: period ?? '12m' })}
        />
        {/* Đang xem một tầng hay phòng thì ô này là toà chứa nó. */}
        {filter.tab === 'reconciliation' ? <WorkPlaceFilter ws={ws} id={filter.rootId ?? undefined} onChange={(rootId) => update({ rootId })} />
          : <BuildingFilter ws={ws} value={root?.ancestors[0]?.id ?? filter.rootId} onChange={(rootId) => update({ rootId })} />}
        <CategoryFilter ws={ws} value={filter.categoryId} onChange={(categoryId) => update({ categoryId })} />
      </FilterBar>
      {root && (
        <Trail
          label="Nơi đang xem"
          steps={[
            { label: 'Mọi địa điểm', to: url({ rootId: null }) },
            ...root.ancestors.map((place) => ({ label: place.name, to: url({ rootId: place.id }) })),
          ]}
          current={root.name}
        />
      )}
      <FilterTabs label="Xem chi phí" tabs={[...COST_TABS]} value={filter.tab} onChange={(tab) => update({ tab })} />
      {filter.tab === 'reconciliation' ? <CostReconciliationView ws={ws} scope={scope} /> : timeline.error ? (
        <ErrorState error={timeline.error} onRetry={() => void timeline.refetch()} />
      ) : (
        <>
          <CostTiles period={choiceLabel(filter.period)} totals={timeline.data?.totals} />
          {timeline.data && <UndatedNote undated={timeline.data.undated} allTime={filter.period === 'all'} />}
          {timeline.data?.totals.total === '0' ? (
            <EmptyState icon={WalletIcon} title="Chưa có khoản chi nào trong kỳ này" description={HOW_TO_RECORD_COSTS} />
          ) : (
            <>
              {filter.tab === 'places' && <CostPlacesView ws={ws} scope={scope} insideUrl={(rootId) => url({ rootId })} />}
              {filter.tab === 'items' && <CostItemsView ws={ws} scope={scope} />}
              {filter.tab === 'months' &&
                (timeline.data ? (
                  <CostTimelineView
                    buckets={timeline.data.buckets}
                    yearUrl={scope.unit === 'YEAR' ? (year) => url({ period: year as CostPeriodChoice }) : null}
                  />
                ) : (
                  <ListSkeleton />
                ))}
            </>
          )}
        </>
      )}
    </Stack>
  )
}

/** Năm nay, năm trước, mọi lúc; thêm năm đang xem nếu nó là một năm khác (mở từ bảng theo năm). */
function periodOptions(current: CostPeriodChoice, year: number): Option<CostPeriodChoice>[] {
  const years: Option<CostPeriodChoice>[] = [
    { value: `${year}`, label: `Năm nay (${year})` },
    { value: `${year - 1}`, label: `Năm trước (${year - 1})` },
  ]
  if (current !== '12m' && current !== 'all' && !years.some(({ value }) => value === current)) {
    years.push({ value: current, label: `Năm ${current}` })
  }
  return [...years, { value: 'all', label: 'Mọi lúc' }]
}

/** Tiền mua không rõ ngày (C3) không thuộc tháng nào, nên nói riêng để các con số không trông như bị thiếu. */
function UndatedNote({ undated, allTime }: { undated: CostTimeline['undated']; allTime: boolean }) {
  if (undated.items === 0) return null
  return (
    <p role="note" className="text-sm text-muted-foreground">
      {`${formatNumber(undated.items)} món có giá mua nhưng không rõ ngày: ${formatMoney(undated.amount)}. `}
      {allTime ? 'Khoản này có trong tổng nhưng không thuộc năm nào. ' : 'Khoản này không tính vào kỳ đang xem. '}
      Ghi ngày mua cho các món đó để tính đúng tháng.
    </p>
  )
}
