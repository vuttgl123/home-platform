import { PlusIcon } from 'lucide-react'
import { useState } from 'react'

import { TextField } from '@/components/form/TextField'
import { Section } from '@/components/page/Section'
import { Button } from '@/components/ui/button'

import { itemCategoryApi } from '../api'
import { useItemCategories } from '../queries'
import type { ItemCategory } from '../types'
import { CatalogEntryDialog } from './CatalogEntryDialog'
import { CatalogTable } from './CatalogTable'
import { DeleteCatalogDialog } from './DeleteCatalogDialog'

/** Phần "Nhóm đồ": nội thất, điện tử… để xếp đồ đạc và gắn mục tuỳ biến theo nhóm. */
export function ItemCategorySection({ ws }: { ws: string }) {
  const categories = useItemCategories(ws)
  const [editing, setEditing] = useState<ItemCategory | 'new' | null>(null)
  const [deleting, setDeleting] = useState<ItemCategory | null>(null)

  return (
    <Section
      title="Nhóm đồ"
      description="Món đồ có thể thuộc một nhóm. Nhóm đã lưu trữ không chọn được cho món mới."
      actions={
        <Button variant="outline" onClick={() => setEditing('new')}>
          <PlusIcon aria-hidden="true" />
          Thêm nhóm
        </Button>
      }
    >
      <CatalogTable
        ws={ws}
        label="Nhóm đồ"
        query={categories}
        empty="Chưa có nhóm đồ nào."
        columns={[
          { header: 'Tên', phone: 'title', className: 'font-medium', cell: (category) => category.name },
          { header: 'Thứ tự', align: 'end', cell: (category) => category.sortOrder },
        ]}
        nameOf={(category) => category.name}
        setArchived={(category, archived) =>
          archived ? itemCategoryApi.archive(ws, category.id) : itemCategoryApi.unarchive(ws, category.id)
        }
        onEdit={setEditing}
        onDelete={setDeleting}
      />
      {editing && <ItemCategoryDialog ws={ws} category={editing === 'new' ? null : editing} onClose={() => setEditing(null)} />}
      {deleting && (
        <DeleteCatalogDialog
          ws={ws}
          name={deleting.name}
          remove={() => itemCategoryApi.remove(ws, deleting.id)}
          archive={() => itemCategoryApi.archive(ws, deleting.id)}
          onClose={() => setDeleting(null)}
        />
      )}
    </Section>
  )
}

function ItemCategoryDialog({ ws, category, onClose }: { ws: string; category: ItemCategory | null; onClose: () => void }) {
  const [name, setName] = useState(category?.name ?? '')
  const [sortOrder, setSortOrder] = useState(category ? String(category.sortOrder) : '')
  const [errors, setErrors] = useState<Record<string, string>>({})

  function validate() {
    const next: Record<string, string> = {}
    if (name.trim() === '') next.name = 'Nhập tên'
    if (name.length > 100) next.name = 'Tối đa 100 ký tự'
    if (sortOrder !== '' && !/^-?\d+$/.test(sortOrder)) next.sortOrder = 'Một số nguyên'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const body = { name: name.trim(), sortOrder: sortOrder === '' ? undefined : Number(sortOrder) }
  return (
    <CatalogEntryDialog
      ws={ws}
      title={category ? 'Sửa nhóm đồ' : 'Thêm nhóm đồ'}
      submitLabel={category ? 'Lưu' : 'Thêm'}
      done={category ? 'Đã lưu thay đổi' : `Đã thêm ${name.trim()}`}
      validate={validate}
      save={() => (category ? itemCategoryApi.update(ws, category.id, body) : itemCategoryApi.create(ws, body))}
      onClose={onClose}
    >
      <TextField label="Tên" required value={name} onChange={(event) => setName(event.target.value)} error={errors.name} />
      <TextField
        label="Thứ tự"
        inputMode="numeric"
        value={sortOrder}
        onChange={(event) => setSortOrder(event.target.value)}
        error={errors.sortOrder}
      />
    </CatalogEntryDialog>
  )
}
