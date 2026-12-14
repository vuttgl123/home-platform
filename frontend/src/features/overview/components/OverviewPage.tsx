import { useQuery } from '@tanstack/react-query'
import { cn } from 'cn'
import { Building2Icon, ClipboardListIcon, ClockIcon, DoorOpenIcon, FileUpIcon, LogOutIcon, PackageCheckIcon, TriangleAlertIcon, UsersIcon, WrenchIcon, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router'
import { Bar, BarChart, Cell, Pie, PieChart, XAxis, YAxis } from 'recharts'

import { ButtonLink } from '@/components/common/ButtonLink'
import { TONE_CLASS, TONE_FILL, type Tone } from '@/components/data/tones'
import { PageHeader } from '@/components/page/PageHeader'
import { Section, SectionLink } from '@/components/page/Section'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Card } from '@/components/ui/card'
import { ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart'
import { RecentActivity } from '@/features/activity'
import { CostChart, HOW_TO_RECORD_COSTS, type CostTimeline } from '@/features/costs'
import { ExportButton } from '@/features/exports'
import { ITEM_STATUS_LABEL, ITEM_STATUS_TONE, type ItemStatus } from '@/features/items'
import { HandoverShortcuts } from '@/features/operations/HandoverViews'
import type { TodoKind } from '@/features/todos'
import { getWorkSummary } from '@/features/work'
import { daysBetween, todayInBusinessZone } from '@/lib/dates'
import { formatNumber } from '@/lib/format'
import { formatMoney } from '@/lib/money'

import type { DayActivity, Overview, StayOps } from '../types'

const STATUSES: ItemStatus[] = ['IN_USE', 'BROKEN', 'STORED', 'REMOVED']
const STAY_METRICS: { key: keyof StayOps; kind: TodoKind; label: string; icon: LucideIcon; alertTone: Tone }[] = [
  { key: 'arrivingSoon', kind: 'ARRIVAL', label: 'sắp nhận chỗ trong 7 ngày', icon: DoorOpenIcon, alertTone: 'primary' },
  { key: 'overdueArrivals', kind: 'ARRIVAL', label: 'quá hạn nhận chỗ', icon: ClockIcon, alertTone: 'danger' },
  { key: 'overdueReturns', kind: 'MOVE_OUT', label: 'quá hạn trả chỗ', icon: LogOutIcon, alertTone: 'danger' },
  { key: 'openIssues', kind: 'HANDOVER_ISSUE', label: 'chênh lệch bàn giao đang mở', icon: ClipboardListIcon, alertTone: 'warning' },
  { key: 'placesNeedingPrep', kind: 'PLACE_PREP', label: 'địa điểm cần chuẩn bị', icon: WrenchIcon, alertTone: 'warning' },
]

/**
 * Trang tổng quan của một không gian đã có địa điểm: các con số chính, chỗ ở theo loại, đồ đạc theo
 * trạng thái, chi phí 12 tháng qua, việc cần xử lý và hoạt động gần đây. Mỗi số về đồ đạc là liên kết tới trang Đồ đạc đã
 * lọc đúng trạng thái đó, để số bấm vào khớp với danh sách mở ra.
 */
export function OverviewPage({ ws, overview }: { ws: string; overview: Overview }) {
  const itemsWith = (status: ItemStatus) => `/w/${ws}/items?status=${status}`
  const { missingCodes, stays } = overview
  const work = useQuery({
    queryKey: ['work-items', ws, 'summary'], queryFn: () => getWorkSummary(ws), meta: { refreshAfterWrites: true },
  })

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Tổng quan"
        description="Chỗ ở, đồ đạc và những thay đổi mới nhất của không gian này."
        actions={
          <>
            <ButtonLink to={`/w/${ws}/import`} variant="outline">
              <FileUpIcon aria-hidden="true" />
              Nhập Excel
            </ButtonLink>
            <ExportButton ws={ws} kind="workspace" label="Tải Excel" />
          </>
        }
      />
      <ul aria-label="Số liệu chính" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Tile icon={Building2Icon} tone="primary" value={overview.places} label="địa điểm" />
        <Tile
          icon={UsersIcon}
          tone="primary"
          value={overview.peopleLiving}
          label={`người đang ở / ${formatNumber(overview.people)} hồ sơ`}
        />
        <Tile icon={PackageCheckIcon} tone="primary" value={overview.itemsByStatus.IN_USE} label="món đồ đang dùng" to={itemsWith('IN_USE')} />
        {/* Chỉ mang màu đỏ khi thật sự có món hỏng. */}
        <Tile
          icon={WrenchIcon}
          tone={overview.itemsByStatus.BROKEN > 0 ? 'danger' : 'primary'}
          value={overview.itemsByStatus.BROKEN}
          label="món hỏng"
          to={itemsWith('BROKEN')}
        />
      </ul>
      {missingCodes.places + missingCodes.items > 0 && (
        <Section title="Cần xử lý">
          <Alert variant="warning">
            <TriangleAlertIcon aria-hidden="true" />
            <AlertTitle className="sr-only">Bản ghi chưa có mã</AlertTitle>
            <AlertDescription className="flex flex-wrap items-center justify-between gap-3">
              <ul className="flex flex-col gap-1">
                {missingCodes.places > 0 && <li>{formatNumber(missingCodes.places)} địa điểm chưa có mã</li>}
                {missingCodes.items > 0 && <li>{formatNumber(missingCodes.items)} đồ chưa có mã</li>}
              </ul>
              {/* Một liên kết thật (không phải nút): nó mở trang Danh mục và cuộn tới phần "Mã tự cấp". */}
              <ButtonLink to={`/w/${ws}/catalog#ma-tu-cap`} variant="outline" size="sm" className="no-underline!">
                Cấp mã
              </ButtonLink>
            </AlertDescription>
          </Alert>
        </Section>
      )}
      <HandoverShortcuts ws={ws} />
      {work.data && <Section title="Việc đang mở" actions={<SectionLink to={`/w/${ws}/work`}>Việc hôm nay</SectionLink>}>
        <ul aria-label="Số việc đang mở" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Tile icon={WrenchIcon} tone={work.data.blocking ? 'warning' : 'neutral'} value={work.data.blocking ?? 0}
            label="việc cản bàn giao" to={`/w/${ws}/work?focus=BLOCKING`} />
          <Tile icon={ClockIcon} tone={work.data.overdue ? 'danger' : 'neutral'} value={work.data.overdue ?? 0}
            label="việc quá hạn" to={`/w/${ws}/work?focus=OVERDUE`} />
          <Tile icon={UsersIcon} tone="info" value={work.data.pending ?? 0} label="việc chờ tiếp nhận" to={`/w/${ws}/work?focus=PENDING`} />
          <Tile icon={ClipboardListIcon} tone="neutral" value={work.data.unassigned ?? 0} label="việc chưa phân công" to={`/w/${ws}/work?focus=UNASSIGNED`} />
        </ul>
      </Section>}
      {stays ? (
        <Section title="Vận hành cư trú">
          <ul aria-label="Vận hành cư trú" className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
            {STAY_METRICS.map(({ key, kind, label, icon, alertTone }) => (
              <Tile
                key={key}
                icon={icon}
                tone={stays[key] > 0 ? alertTone : 'neutral'}
                value={stays[key]}
                label={label}
                to={`/w/${ws}/todos?kind=${kind}`}
              />
            ))}
          </ul>
        </Section>
      ) : null}
      <div className="grid gap-6 xl:grid-cols-3">
        <Section
          title="Chỗ ở theo loại"
          className="xl:col-span-2"
          actions={<SectionLink to={`/w/${ws}/vacancies`}>Xem chỗ trống</SectionLink>}
        >
          <Card className="flex-1 gap-3 p-4">
            <OccupancyChart types={overview.placeTypes} />
            <ul className="grid gap-x-6 text-sm sm:grid-cols-2">
              {overview.placeTypes.map((type) => (
                <OccupancyRow key={type.typeId} name={type.name} total={type.total} occupied={type.occupied} />
              ))}
            </ul>
          </Card>
        </Section>
        <div className="flex flex-col gap-6">
          <Section title="Đồ đạc theo trạng thái">
            <Card className="gap-3 p-4">
              <ItemsDonut counts={overview.itemsByStatus} />
              <ul className="grid gap-1 text-sm sm:grid-cols-2">
                {STATUSES.map((status) => (
                  <li key={status}>
                    <Link to={itemsWith(status)} className="flex items-center justify-between gap-4 rounded-md px-2 py-1.5 hover:bg-muted">
                      <span className="inline-flex items-center gap-2">
                        <span aria-hidden="true" className="size-2 rounded-full" style={{ backgroundColor: TONE_FILL[ITEM_STATUS_TONE[status]] }} />
                        {ITEM_STATUS_LABEL[status]}
                      </span>{' '}
                      <span className="font-medium tabular-nums">{formatNumber(overview.itemsByStatus[status])}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Card>
          </Section>
          {overview.endingSoon && <EndingSoon ws={ws} endingSoon={overview.endingSoon} />}
        </div>
        <div className="flex flex-col gap-6 xl:col-span-2">
          {overview.costs && (
            <Section title="Chi phí 12 tháng qua" actions={<SectionLink to={`/w/${ws}/costs`}>Xem chi phí</SectionLink>}>
              <Card className="gap-3 p-4">
                <Costs costs={overview.costs} />
              </Card>
            </Section>
          )}
          <Section title="Hoạt động 14 ngày qua">
            <Card className="gap-3 p-4">
              <ActivityChart days={overview.activityByDay} />
            </Card>
          </Section>
        </div>
        <RecentActivity ws={ws} />
      </div>
    </div>
  )
}

/** Một ô số lớn có biểu tượng; có `to` thì cả ô là một liên kết. */
function Tile({ icon: Icon, tone, value, label, to }: { icon: LucideIcon; tone: Tone; value: number; label: string; to?: string }) {
  const content = (
    <>
      <span aria-hidden="true" className={cn('flex size-10 shrink-0 items-center justify-center rounded-lg', TONE_CLASS[tone])}>
        <Icon className="size-5" />
      </span>
      <span className="flex min-w-0 flex-col gap-1">
        <span className="text-2xl leading-none font-semibold tracking-tight wrap-anywhere tabular-nums">{formatNumber(value)}</span>{' '}
        <span className="supporting-text text-pretty">{label}</span>
      </span>
    </>
  )
  const box = 'flex h-full min-w-0 flex-col gap-3 rounded-lg border bg-card p-3 sm:flex-row sm:items-center sm:gap-4 sm:p-4'
  return (
    <li className="min-w-0">
      {to ? (
        <Link to={to} className={cn(box, 'transition-colors hover:border-primary/40 hover:bg-accent')}>
          {content}
        </Link>
      ) : (
        <div className={box}>{content}</div>
      )}
    </li>
  )
}

/**
 * Một loại địa điểm: tên, chữ "có người · trống" và thanh tỷ lệ. Thanh mang giá trị phần trăm làm
 * tròn cho công cụ đọc màn hình; chữ bên cạnh đã nói đủ số.
 */
function OccupancyRow({ name, total, occupied }: { name: string; total: number; occupied: number }) {
  const percent = total === 0 ? 0 : Math.round((occupied / total) * 100)
  return (
    <li className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b py-2 last:border-b-0">
      <span className="font-medium">{name}</span>{' '}
      <span className="inline-flex items-baseline gap-3 text-muted-foreground tabular-nums">
        <span>
          {formatNumber(occupied)} có người · {formatNumber(total - occupied)} trống
        </span>
        <span className="font-semibold text-primary">{percent}%</span>
      </span>
    </li>
  )
}

/** Cột chồng theo loại địa điểm: phần có người và phần trống. Chỉ để nhìn; số nằm ở danh sách. */
function OccupancyChart({ types }: { types: Overview['placeTypes'] }) {
  const config = { occupied: { label: 'Có người', color: 'var(--primary)' }, vacant: { label: 'Trống', color: 'var(--chart-track)' } } satisfies ChartConfig
  const data = types.map((type) => ({ name: type.name, occupied: type.occupied, vacant: type.total - type.occupied }))
  return (
    <ChartContainer config={config} aria-hidden="true" className="aspect-auto min-h-56 w-full flex-1">
      <BarChart data={data} margin={{ left: 0, right: 8, top: 8, bottom: 0 }}>
        <XAxis dataKey="name" tickLine={false} axisLine={false} />
        <YAxis allowDecimals={false} width={32} tickLine={false} axisLine={false} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <ChartLegend itemSorter={null} content={<ChartLegendContent />} />
        <Bar dataKey="occupied" stackId="a" fill="var(--color-occupied)" maxBarSize={64} isAnimationActive={false} />
        <Bar dataKey="vacant" stackId="a" fill="var(--color-vacant)" maxBarSize={64} radius={[4, 4, 0, 0]} isAnimationActive={false} />
      </BarChart>
    </ChartContainer>
  )
}

/** Vành khuyên theo trạng thái đồ, tổng số món ở giữa; số từng trạng thái nằm ở danh sách bên dưới. */
function ItemsDonut({ counts }: { counts: Record<ItemStatus, number> }) {
  const data = STATUSES.map((status) => ({ status, label: ITEM_STATUS_LABEL[status], value: counts[status], fill: TONE_FILL[ITEM_STATUS_TONE[status]] }))
  const total = data.reduce((sum, row) => sum + row.value, 0)
  const config = Object.fromEntries(STATUSES.map((status) => [status, { label: ITEM_STATUS_LABEL[status] }])) satisfies ChartConfig
  return (
    <div className="relative">
      <ChartContainer config={config} aria-hidden="true" className="aspect-auto h-48 w-full">
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="label" innerRadius="62%" outerRadius="90%" strokeWidth={2} isAnimationActive={false}>
            {data.map((row) => (
              <Cell key={row.status} fill={row.fill} />
            ))}
          </Pie>
        </PieChart>
      </ChartContainer>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-semibold tabular-nums">{formatNumber(total)}</span>
        <span className="text-xs text-muted-foreground">món đồ</span>
      </div>
    </div>
  )
}

/** Cột chồng theo ngày (14 ngày) và hành động; kèm tổng để đọc nhanh. Backend cũ chưa có số liệu thì báo. */
function ActivityChart({ days }: { days: DayActivity[] | undefined }) {
  if (!days || days.length === 0) {
    return <p className="text-sm text-muted-foreground">Chưa có số liệu hoạt động theo ngày.</p>
  }
  const sum = (day: DayActivity) => day.created + day.updated + day.deleted + day.restored
  const total = days.reduce((acc, day) => acc + sum(day), 0)
  const config = {
    created: { label: 'Tạo', color: TONE_FILL.success },
    updated: { label: 'Sửa', color: TONE_FILL.info },
    deleted: { label: 'Xoá', color: TONE_FILL.danger },
    restored: { label: 'Khôi phục', color: TONE_FILL.violet },
  } satisfies ChartConfig
  const data = days.map((day) => ({ ...day, label: `${day.date.slice(8, 10)}/${day.date.slice(5, 7)}` }))
  return (
    <>
      <p className="flex flex-wrap gap-x-4 text-sm text-muted-foreground">
        <span className="font-semibold text-foreground">{formatNumber(total)} thay đổi</span>
        <span>Hôm nay: {formatNumber(sum(days[days.length - 1]))}</span>
      </p>
      <ChartContainer config={config} aria-hidden="true" className="aspect-auto h-56 w-full">
        <BarChart data={data} margin={{ left: 0, right: 8, top: 8, bottom: 0 }}>
          <XAxis dataKey="label" tickLine={false} axisLine={false} interval="preserveStartEnd" />
          <YAxis allowDecimals={false} width={32} tickLine={false} axisLine={false} />
          <ChartTooltip content={<ChartTooltipContent />} />
          <ChartLegend itemSorter={null} content={<ChartLegendContent />} />
          {(['created', 'updated', 'deleted', 'restored'] as const).map((key, index, keys) => (
            <Bar key={key} dataKey={key} stackId="a" fill={`var(--color-${key})`} radius={index === keys.length - 1 ? [4, 4, 0, 0] : 0} isAnimationActive={false} />
          ))}
        </BarChart>
      </ChartContainer>
    </>
  )
}

/** Tổng 12 tháng, tiền của tháng này và biểu đồ; chưa chi gì thì chỉ chỗ ghi tiền. */
function Costs({ costs }: { costs: CostTimeline }) {
  if (costs.totals.total === '0') {
    return <p className="text-sm text-muted-foreground">{`Chưa có khoản chi nào trong 12 tháng qua. ${HOW_TO_RECORD_COSTS}`}</p>
  }
  return (
    <>
      <p className="flex flex-wrap gap-x-4 text-sm text-muted-foreground tabular-nums">
        <span className="font-semibold text-foreground">{formatMoney(costs.totals.total)}</span>
        <span>{`Tháng này: ${formatMoney(costs.buckets.at(-1)?.total ?? '0')}`}</span>
      </p>
      <CostChart buckets={costs.buckets} />
    </>
  )
}

/** Số ngày từ hôm nay (giờ nghiệp vụ) tới `date`, theo lịch. */
function daysUntil(date: string): number {
  return daysBetween(todayInBusinessZone(), date)
}

/** Người sắp chuyển đi trong 30 ngày tới, gần nhất trước; quá 10 người thì ghi tổng ở cuối. */
function EndingSoon({ ws, endingSoon }: { ws: string; endingSoon: NonNullable<Overview['endingSoon']> }) {
  return (
    <Section title="Sắp chuyển đi">
      <Card className="gap-2 p-4 text-sm">
        {endingSoon.rows.length === 0 ? (
          <p className="text-muted-foreground">Không ai chuyển đi trong 30 ngày tới</p>
        ) : (
          <ul className="flex flex-col divide-y">
            {endingSoon.rows.map((row) => {
              const days = daysUntil(row.endDate)
              return (
                <li key={row.occupancyId} className="flex items-center justify-between gap-3 py-1.5">
                  <span className="min-w-0 truncate">
                    <Link to={`/w/${ws}/people/${row.personId}`} className="font-medium hover:underline">
                      {row.personName}
                    </Link>
                    <span className="text-muted-foreground"> · </span>
                    <Link to={`/w/${ws}/places/${row.placeId}`} className="text-muted-foreground hover:underline">
                      {row.placeName}
                    </Link>
                  </span>
                  <span className={cn('shrink-0 tabular-nums', days <= 3 ? 'font-medium text-warning-foreground' : 'text-muted-foreground')}>
                    {days <= 0 ? 'hôm nay' : `còn ${formatNumber(days)} ngày`}
                  </span>
                </li>
              )
            })}
          </ul>
        )}
        {endingSoon.total > endingSoon.rows.length && (
          <p className="text-xs text-muted-foreground">{`Hiện ${formatNumber(endingSoon.rows.length)} trong ${formatNumber(endingSoon.total)} người`}</p>
        )}
      </Card>
    </Section>
  )
}
