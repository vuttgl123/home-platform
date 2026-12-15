import { useState } from 'react'
import { useParams, useSearchParams } from 'react-router'

import { ButtonLink } from '@/components/common/ButtonLink'
import { PageHeader } from '@/components/page/PageHeader'
import { Stack } from '@/components/page/Stack'
import { FieldError } from '@/components/ui/field'
import { OccupancyFormDialog } from '@/features/people'
import { PlanStayDialog } from '@/features/stays'
import { todayInBusinessZone } from '@/lib/dates'
import { formatDate } from '@/lib/format'
import { isId } from '@/lib/ids'

import { VacancyFilters } from '../components/VacancyFilters'
import { VacancyList } from '../components/VacancyList'
import { useVacancies } from '../queries'
import { dateParam, rangeProblem, vacancyRange } from '../range'
import type { Vacancy, VacancyFilter } from '../types'

/** Câu dưới tiêu đề: nói rõ đang tìm chỗ cho ngày nào. */
function rangeText(filter: VacancyFilter, today: string): string {
  if (filter.from == null && filter.to == null) return 'Những chỗ còn xếp thêm người được hôm nay.'
  const { first, last } = vacancyRange(filter, today)
  if (first === last) return `Những chỗ còn xếp thêm người được ngày ${formatDate(first)}.`
  return `Những chỗ còn xếp thêm người được suốt từ ${formatDate(first)} tới ${formatDate(last)}.`
}

/**
 * Trang `/w/:workspaceId/vacancies`: chỗ còn xếp thêm người được hôm nay, hay suốt một khoảng ngày (spec
 * Đợt 13, H14). Bộ lọc nằm trên URL (`?type=`, `?root=`, `?from=`, `?to=`); giá trị lạ bị bỏ qua.
 */
export function VacanciesPage() {
  const { workspaceId = '' } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const type = searchParams.get('type')
  const root = searchParams.get('root')
  const filter: VacancyFilter = {
    placeTypeId: isId(type) ? type : null,
    rootId: isId(root) ? root : null,
    from: dateParam(searchParams.get('from')),
    to: dateParam(searchParams.get('to')),
  }
  const today = todayInBusinessZone()
  const problem = rangeProblem(filter, today)
  const queueParams = new URLSearchParams({ new: '1' })
  if (filter.rootId) queueParams.set('area', filter.rootId)
  if (filter.placeTypeId) queueParams.set('type', filter.placeTypeId)
  if (!problem && (filter.from || filter.to)) {
    const { first, last } = vacancyRange(filter, today)
    queueParams.set('from', first)
    queueParams.set('through', last)
  }
  const list = useVacancies(workspaceId, filter)
  const [seat, setSeat] = useState<{ place: Vacancy; range: ReturnType<typeof vacancyRange> | null } | null>(null)

  function openSeat(place: Vacancy) {
    const range = filter.from || filter.to ? vacancyRange(filter, today) : null
    setSeat({ place, range })
  }

  function update(next: VacancyFilter) {
    const params = new URLSearchParams()
    if (next.placeTypeId) params.set('type', next.placeTypeId)
    if (next.rootId) params.set('root', next.rootId)
    if (next.from) params.set('from', next.from)
    if (next.to) params.set('to', next.to)
    setSearchParams(params, { replace: true })
  }

  return (
    <Stack>
      <PageHeader title="Chỗ trống" description={rangeText(filter, today)}
        actions={<ButtonLink variant="outline" to={`/w/${workspaceId}/stay-waitlist?${queueParams}`}>Ghi nhu cầu chờ</ButtonLink>} />
      <VacancyFilters ws={workspaceId} filter={filter} onChange={update} />
      {problem ? <FieldError>{problem}</FieldError> : <VacancyList ws={workspaceId} list={list} onSeat={openSeat} />}
      {seat?.range ? (
        <PlanStayDialog
          ws={workspaceId}
          open
          onOpenChange={(open) => !open && setSeat(null)}
          place={seat.place}
          initialRange={seat.range}
        />
      ) : seat ? (
        <OccupancyFormDialog
          ws={workspaceId}
          open
          onOpenChange={(open) => !open && setSeat(null)}
          mode="create"
          place={seat.place}
        />
      ) : null}
    </Stack>
  )
}
