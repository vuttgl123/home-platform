import { PackageIcon, PlusIcon } from 'lucide-react'
import { useState } from 'react'
import { useParams } from 'react-router'

import { FilterBar } from '@/components/data/FilterBar'
import { FilterSelect } from '@/components/data/FilterSelect'
import { EmptyState } from '@/components/feedback/EmptyState'
import { PageHeader } from '@/components/page/PageHeader'
import { Stack } from '@/components/page/Stack'
import { Button } from '@/components/ui/button'
import { AttributeFilters, filterableDefs, useAllFieldDefs, useItemCategories } from '@/features/catalog'
import { ExportButton } from '@/features/exports'
import { BuildingFilter } from '@/features/places'
import { useUrlFilter } from '@/hooks/use-url-filter'

import { ItemFormDialog } from '../components/ItemFormDialog'
import { ItemList } from '../components/ItemList'
import { ITEM_STATUSES, readItemFilter, writeItemFilter } from '../itemFilter'
import { ITEM_STATUS_LABEL } from '../labels'
import { useAllItems } from '../queries'

/**
 * Trang `/w/:workspaceId/items`: mọi món đồ của không gian (spec Đợt 11, S5): tìm trong tên, mã, mô
 * tả; lọc theo trạng thái, nhóm, toà và mục tuỳ biến.
 */
export function ItemsPage() {
  const { workspaceId = '' } = useParams()
  const fieldDefs = useAllFieldDefs(workspaceId, 'ITEM')
  const defs = fieldDefs.data ?? []
  const { filter, settled, settledParams, update } = useUrlFilter((params) => readItemFilter(params, defs), writeItemFilter)
  // Điều kiện trên URL chỉ đọc được khi đã có danh sách mục; chờ để không tải một lần không có chúng.
  const items = useAllItems(workspaceId, settled, !(settledParams.has('f') && fieldDefs.isPending))
  const categories = useItemCategories(workspaceId).data ?? []
  const filtered = writeItemFilter(settled).toString() !== ''
  const [adding, setAdding] = useState(false)

  const addButton = (
    <Button onClick={() => setAdding(true)}>
      <PlusIcon aria-hidden="true" />
      Thêm đồ
    </Button>
  )

  return (
    <Stack>
      <PageHeader
        title="Đồ đạc"
        description="Mọi món đồ của không gian này, ở bất kỳ chỗ nào."
        actions={
          <>
            <ExportButton
              ws={workspaceId}
              kind="items"
              query={{ status: filter.status ?? undefined, categoryId: filter.categoryId ?? undefined }}
              label="Xuất Excel"
            />
            {addButton}
          </>
        }
      />
      <FilterBar
        search={{ label: 'Tìm đồ', placeholder: 'Tên, mã, mô tả…', value: filter.q, onChange: (q) => update({ ...filter, q }) }}
        activeCount={[filter.status, filter.categoryId, filter.rootId].filter((value) => value != null).length + filter.conditions.length}
        onClear={() => update({ q: filter.q, status: null, categoryId: null, rootId: null, conditions: [] })}
      >
        <FilterSelect
          label="Trạng thái"
          any="Chưa gỡ"
          options={ITEM_STATUSES.map((status) => ({ value: status, label: ITEM_STATUS_LABEL[status] }))}
          value={filter.status}
          onChange={(status) => update({ ...filter, status })}
        />
        <FilterSelect
          label="Nhóm"
          any="Mọi nhóm"
          options={categories.map((category) => ({
            value: category.id,
            label: category.status === 'ARCHIVED' ? `${category.name} (đã lưu trữ)` : category.name,
          }))}
          value={filter.categoryId}
          onChange={(categoryId) => update({ ...filter, categoryId })}
        />
        <BuildingFilter ws={workspaceId} value={filter.rootId} onChange={(rootId) => update({ ...filter, rootId })} />
        <AttributeFilters
          defs={filterableDefs(defs, filter.categoryId)}
          value={filter.conditions}
          onChange={(conditions) => update({ ...filter, conditions })}
        />
      </FilterBar>
      <ItemList
        ws={workspaceId}
        list={items}
        showPlace
        removed={settled.status === 'REMOVED'}
        empty={
          filtered ? (
            'Không có món nào khớp bộ lọc.'
          ) : (
            <EmptyState icon={PackageIcon} title="Chưa có món đồ nào" description="Thêm máy lạnh, giường, tủ… để theo dõi bảo hành và bảo trì." action={addButton} />
          )
        }
      />
      <ItemFormDialog ws={workspaceId} mode="create" place="choose" open={adding} onOpenChange={setAdding} />
    </Stack>
  )
}
