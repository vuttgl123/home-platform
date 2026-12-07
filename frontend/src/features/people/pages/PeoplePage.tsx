import { PlusIcon, UsersIcon } from 'lucide-react'
import { useState } from 'react'
import { useParams } from 'react-router'

import { PersonAvatar } from '@/components/common/PersonAvatar'
import { CursorListView } from '@/components/data/CursorListView'
import { DataTable, type Column } from '@/components/data/DataTable'
import { FilterBar } from '@/components/data/FilterBar'
import { FilterSelect } from '@/components/data/FilterSelect'
import { RowLink } from '@/components/data/RowLink'
import { EmptyState } from '@/components/feedback/EmptyState'
import { PageHeader } from '@/components/page/PageHeader'
import { Stack } from '@/components/page/Stack'
import { Button } from '@/components/ui/button'
import { AttributeFilters, filterableDefs, useAllFieldDefs } from '@/features/catalog'
import { ExportButton } from '@/features/exports'
import { thumbnailUrl } from '@/features/media'
import { BuildingFilter } from '@/features/places'
import { useUrlFilter } from '@/hooks/use-url-filter'

import { PersonFormDialog } from '../components/PersonFormDialog'
import { isFiltered, readPersonFilter, writePersonFilter } from '../personFilter'
import { usePeopleList } from '../queries'
import type { PersonFilter, PersonSummary } from '../types'

const LIVING: { value: NonNullable<PersonFilter['living']>; label: string }[] = [
  { value: 'yes', label: 'Đang ở' },
  { value: 'no', label: 'Không ở đâu' },
]

/**
 * Trang `/w/:workspaceId/people`: mọi người của không gian (spec Đợt 11, S4). Một ô tìm trong họ tên,
 * số điện thoại, email, giấy tờ, ghi chú; lọc theo nơi đang ở và mục tuỳ biến.
 */
export function PeoplePage() {
  const { workspaceId = '' } = useParams()
  const fieldDefs = useAllFieldDefs(workspaceId, 'PERSON')
  const defs = fieldDefs.data ?? []
  const { filter, settled, settledParams, update } = useUrlFilter((params) => readPersonFilter(params, defs), writePersonFilter)
  // Điều kiện trên URL chỉ đọc được khi đã có danh sách mục; chờ để không tải một lần không có chúng.
  const list = usePeopleList(workspaceId, settled, !(settledParams.has('f') && fieldDefs.isPending))
  const [adding, setAdding] = useState(false)

  const addButton = (
    <Button onClick={() => setAdding(true)}>
      <PlusIcon aria-hidden="true" />
      Thêm người
    </Button>
  )

  const columns: Column<PersonSummary>[] = [
    {
      header: 'Họ tên',
      phone: 'title',
      cell: (person) => (
        <span className="flex items-center gap-3">
          <PersonAvatar name={person.fullName} photoUrl={person.avatarFileId ? thumbnailUrl(workspaceId, person.avatarFileId) : null} />
          <RowLink to={`/w/${workspaceId}/people/${person.id}`}>{person.fullName}</RowLink>
        </span>
      ),
    },
    { header: 'Số điện thoại', className: 'tabular-nums', cell: (person) => person.phone },
    {
      header: 'Giấy tờ',
      className: 'tabular-nums',
      cell: (person) => person.idNumber && [person.idType, person.idNumber].filter(Boolean).join(' '),
    },
  ]

  return (
    <Stack>
      <PageHeader
        title="Người"
        description="Người ở, chủ nhà, khách và mọi ai có hồ sơ."
        actions={
          <>
            <ExportButton ws={workspaceId} kind="people" label="Xuất Excel" />
            {addButton}
          </>
        }
      />
      <FilterBar
        search={{
          label: 'Tìm người',
          placeholder: 'Tên, SĐT, email, giấy tờ, ghi chú…',
          value: filter.q,
          onChange: (q) => update({ ...filter, q }),
        }}
        activeCount={(filter.living ? 1 : 0) + (filter.rootId ? 1 : 0) + filter.conditions.length}
        onClear={() => update({ q: filter.q, living: null, rootId: null, conditions: [] })}
      >
        <FilterSelect
          label="Cư trú"
          any="Mọi người"
          options={LIVING}
          value={filter.living}
          onChange={(living) => update({ ...filter, living, rootId: living === 'no' ? null : filter.rootId })}
        />
        {/* Đang ở trong một toà nghĩa là đang ở: chọn toà thì "Cư trú" thành "Đang ở". */}
        <BuildingFilter
          ws={workspaceId}
          disabled={filter.living === 'no'}
          value={filter.rootId}
          onChange={(rootId) => update({ ...filter, rootId, living: rootId ? 'yes' : filter.living })}
        />
        <AttributeFilters
          defs={filterableDefs(defs, null)}
          value={filter.conditions}
          onChange={(conditions) => update({ ...filter, conditions })}
        />
      </FilterBar>
      <CursorListView
        list={list}
        empty={
          isFiltered(settled) ? (
            'Không tìm thấy ai.'
          ) : (
            <EmptyState icon={UsersIcon} title="Chưa có ai" description="Hồ sơ người ở, chủ nhà, khách sẽ hiện ở đây." action={addButton} />
          )
        }
      >
        {(people) => <DataTable label="Người" columns={columns} rows={people} />}
      </CursorListView>
      <PersonFormDialog ws={workspaceId} mode="create" open={adding} onOpenChange={setAdding} />
    </Stack>
  )
}
