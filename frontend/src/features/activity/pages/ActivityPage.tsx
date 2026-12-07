import { Link, useParams, useSearchParams } from 'react-router'

import { CursorListView } from '@/components/data/CursorListView'
import { FilterBar } from '@/components/data/FilterBar'
import { FilterCheck } from '@/components/data/FilterCheck'
import { FilterDate } from '@/components/data/FilterDate'
import { FilterSelect } from '@/components/data/FilterSelect'
import { RowList } from '@/components/data/RowList'
import { PageHeader } from '@/components/page/PageHeader'
import { Stack } from '@/components/page/Stack'
import { LineTabsList } from '@/components/page/UrlTabs'
import { FieldError } from '@/components/ui/field'
import { Tabs } from '@/components/ui/tabs'
import { ACTION_LABEL, type ChangeAction } from '@/features/history'

import { ActivityRow } from '../components/ActivityRow'
import { hasFilters, rangeIsValid, readFilter, writeFilter } from '../filters'
import { ENTITY_LABEL } from '../labels'
import { useActivity } from '../queries'
import type { ActivityFilter, ActivityType } from '../types'

const TABS = [
  { value: 'ALL', label: 'Tất cả' },
  ...(['PLACE', 'PERSON', 'ITEM', 'MAINTENANCE'] as const).map((type) => ({ value: type, label: ENTITY_LABEL[type] })),
]
const ACTIONS: ChangeAction[] = ['CREATE', 'UPDATE', 'DELETE', 'RESTORE']

/**
 * Trang `/w/:workspaceId/activity`: mọi thay đổi của không gian, mới nhất trước. Lọc theo loại bản
 * ghi (tab), hành động, khoảng ngày và "chỉ việc tôi làm"; mọi lọc nằm trên URL
 * (`?type=&action=&mine=1&from=&to=`) để chép gửi người khác. Cũng là chỗ khôi phục thứ đã xoá.
 */
export function ActivityPage() {
  const { workspaceId = '' } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const filter = readFilter(searchParams)
  const validRange = rangeIsValid(filter)
  const activity = useActivity(workspaceId, filter)

  function update(change: Partial<ActivityFilter>) {
    setSearchParams(writeFilter({ ...filter, ...change }), { replace: true })
  }

  return (
    <Stack>
      <PageHeader
        title="Hoạt động"
        description={
          <>
            Mọi lần tạo, sửa, xoá, khôi phục trong không gian này. Chỉ cần lấy lại thứ đã xoá thì{' '}
            <Link to={`/w/${workspaceId}/trash`} className="text-primary underline underline-offset-4">
              mở Thùng rác
            </Link>
            .
          </>
        }
      />
      <Tabs value={filter.type ?? 'ALL'} onValueChange={(value) => update({ type: value === 'ALL' ? null : (value as ActivityType) })}>
        <LineTabsList tabs={TABS} />
      </Tabs>
      <FilterBar
        activeCount={[filter.action, filter.from, filter.to].filter((value) => value != null).length + (filter.mine ? 1 : 0)}
        onClear={() => update({ action: null, mine: false, from: null, to: null })}
      >
        <FilterSelect
          label="Hành động"
          any="Tất cả"
          options={ACTIONS.map((action) => ({ value: action, label: ACTION_LABEL[action] }))}
          value={filter.action}
          onChange={(action) => update({ action })}
        />
        <FilterDate label="Từ ngày" value={filter.from} max={filter.to ?? undefined} onChange={(from) => update({ from })} />
        <FilterDate label="Đến ngày" value={filter.to} min={filter.from ?? undefined} onChange={(to) => update({ to })} />
        <FilterCheck label="Chỉ việc tôi làm" checked={filter.mine} onChange={(mine) => update({ mine })} />
      </FilterBar>
      {validRange ? (
        <CursorListView list={activity} empty={hasFilters(filter) ? 'Không có hoạt động khớp bộ lọc.' : 'Chưa có hoạt động nào.'}>
          {(entries) => (
            <RowList ordered>
              {entries.map((entry) => (
                <ActivityRow key={entry.id} ws={workspaceId} entry={entry} />
              ))}
            </RowList>
          )}
        </CursorListView>
      ) : (
        <FieldError>Từ ngày phải trước hoặc bằng Đến ngày</FieldError>
      )}
    </Stack>
  )
}
