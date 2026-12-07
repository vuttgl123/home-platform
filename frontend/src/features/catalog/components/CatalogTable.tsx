import { ArchiveIcon, ArchiveRestoreIcon, PencilIcon, Trash2Icon } from 'lucide-react'
import type { ComponentProps } from 'react'

import { ActionMenu } from '@/components/common/ActionMenu'
import { DataTable, type Column } from '@/components/data/DataTable'
import { QueryListView } from '@/components/data/QueryListView'
import { ToneBadge } from '@/components/data/ToneBadge'
import { toast } from '@/components/ui/toast'

import { useCatalogWrite } from '../queries'

type CatalogRow = { id: string; status: 'ACTIVE' | 'ARCHIVED' }

/**
 * Bảng của một phần danh mục: dòng đã lưu trữ xuống cuối và chữ mờ, cột cuối là trạng thái, mỗi dòng có
 * menu sửa, lưu trữ (hoặc bỏ lưu trữ) và xoá.
 *
 * @param nameOf tên của dòng, để gọi tên menu
 * @param setArchived lệnh lưu trữ hay bỏ lưu trữ một dòng
 * @param onDelete bỏ trống nếu loại danh mục này không xoá được
 */
export function CatalogTable<T extends CatalogRow>({
  ws,
  label,
  query,
  empty,
  columns,
  nameOf,
  setArchived,
  onEdit,
  onDelete,
}: {
  ws: string
  label: string
  query: ComponentProps<typeof QueryListView<T>>['query']
  empty: string
  columns: Column<T>[]
  nameOf: (row: T) => string
  setArchived: (row: T, archived: boolean) => Promise<unknown>
  onEdit: (row: T) => void
  onDelete?: (row: T) => void
}) {
  const toggle = useCatalogWrite(ws, (row: T) => setArchived(row, row.status !== 'ARCHIVED'))
  return (
    <QueryListView query={query} empty={empty}>
      {(rows) => (
        <DataTable
          label={label}
          rows={[...rows].sort((a, b) => Number(a.status === 'ARCHIVED') - Number(b.status === 'ARCHIVED'))}
          isMuted={(row) => row.status === 'ARCHIVED'}
          columns={[
            ...columns,
            {
              header: 'Trạng thái',
              phone: 'aside',
              cell: (row) =>
                row.status === 'ARCHIVED' ? <ToneBadge tone="neutral">Đã lưu trữ</ToneBadge> : <ToneBadge tone="success">Đang dùng</ToneBadge>,
            },
          ]}
          actions={(row) => (
            <ActionMenu
              label={`Thao tác với ${nameOf(row)}`}
              groups={[
                [
                  { label: 'Sửa', icon: PencilIcon, onSelect: () => onEdit(row) },
                  {
                    label: row.status === 'ARCHIVED' ? 'Bỏ lưu trữ' : 'Lưu trữ',
                    icon: row.status === 'ARCHIVED' ? ArchiveRestoreIcon : ArchiveIcon,
                    onSelect: () => toggle.mutate(row, { onError: (error) => toast.add({ title: error.detail, type: 'error' }) }),
                  },
                ],
                [onDelete != null && { label: 'Xoá', icon: Trash2Icon, destructive: true, onSelect: () => onDelete(row) }],
              ]}
            />
          )}
        />
      )}
    </QueryListView>
  )
}
