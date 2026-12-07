import { PlusIcon } from 'lucide-react'
import { useState } from 'react'

import { TextField } from '@/components/form/TextField'
import { Section } from '@/components/page/Section'
import { Button } from '@/components/ui/button'

import { placeTypeApi } from '../api'
import { suggestTypeCode } from '../codeRules'
import { usePlaceTypes } from '../queries'
import type { PlaceType } from '../types'
import { CatalogEntryDialog } from './CatalogEntryDialog'
import { CatalogTable } from './CatalogTable'
import { DeleteCatalogDialog } from './DeleteCatalogDialog'

const CODE = /^[A-Z0-9_]+$/

/** Phần "Loại địa điểm": toà nhà, tầng, phòng… do không gian tự định nghĩa. */
export function PlaceTypeSection({ ws }: { ws: string }) {
  const types = usePlaceTypes(ws)
  const [editing, setEditing] = useState<PlaceType | 'new' | null>(null)
  const [deleting, setDeleting] = useState<PlaceType | null>(null)

  return (
    <Section
      title="Loại địa điểm"
      description="Mỗi địa điểm thuộc một loại. Loại đã lưu trữ không chọn được cho địa điểm mới."
      actions={
        <Button variant="outline" onClick={() => setEditing('new')}>
          <PlusIcon aria-hidden="true" />
          Thêm loại
        </Button>
      }
    >
      <CatalogTable
        ws={ws}
        label="Loại địa điểm"
        query={types}
        empty="Chưa có loại địa điểm nào."
        columns={[
          { header: 'Tên', phone: 'title', className: 'font-medium', cell: (type) => type.name },
          { header: 'Mã', className: 'text-xs tabular-nums', cell: (type) => type.code },
          { header: 'Thứ tự', align: 'end', cell: (type) => type.sortOrder },
        ]}
        nameOf={(type) => type.name}
        setArchived={(type, archived) => (archived ? placeTypeApi.archive(ws, type.id) : placeTypeApi.unarchive(ws, type.id))}
        onEdit={setEditing}
        onDelete={setDeleting}
      />
      {editing && (
        <PlaceTypeDialog
          ws={ws}
          type={editing === 'new' ? null : editing}
          takenCodes={(types.data ?? []).map((type) => type.code)}
          onClose={() => setEditing(null)}
        />
      )}
      {deleting && (
        <DeleteCatalogDialog
          ws={ws}
          name={deleting.name}
          remove={() => placeTypeApi.remove(ws, deleting.id)}
          archive={() => placeTypeApi.archive(ws, deleting.id)}
          onClose={() => setDeleting(null)}
        />
      )}
    </Section>
  )
}

/**
 * Thêm hoặc sửa một loại địa điểm. Khi thêm, mã được suy từ tên (`suggestTypeCode`); người dùng vẫn
 * có thể "Tự đặt mã". Mã không đổi được sau khi tạo.
 */
function PlaceTypeDialog({
  ws,
  type,
  takenCodes,
  onClose,
}: {
  ws: string
  type: PlaceType | null
  takenCodes: string[]
  onClose: () => void
}) {
  const [ownCode, setOwnCode] = useState<string | null>(null)
  const [name, setName] = useState(type?.name ?? '')
  const [description, setDescription] = useState(type?.description ?? '')
  const [sortOrder, setSortOrder] = useState(type ? String(type.sortOrder) : '')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const code = type?.code ?? ownCode ?? suggestTypeCode(name, takenCodes)

  function validate() {
    const next: Record<string, string> = {}
    if (!type && ownCode == null && code === '') next.code = 'Tên cần có chữ hoặc số để làm mã; hoặc tự đặt mã'
    else if (!type && !CODE.test(code)) next.code = 'Chỉ chữ in hoa không dấu, số và _'
    if (code.length > 50) next.code = 'Tối đa 50 ký tự'
    if (name.trim() === '') next.name = 'Nhập tên'
    if (name.length > 100) next.name = 'Tối đa 100 ký tự'
    if (description.length > 500) next.description = 'Tối đa 500 ký tự'
    if (sortOrder !== '' && !/^-?\d+$/.test(sortOrder)) next.sortOrder = 'Một số nguyên'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const common = {
    name: name.trim(),
    description: description.trim() || undefined,
    sortOrder: sortOrder === '' ? undefined : Number(sortOrder),
  }
  return (
    <CatalogEntryDialog
      ws={ws}
      title={type ? 'Sửa loại địa điểm' : 'Thêm loại địa điểm'}
      submitLabel={type ? 'Lưu' : 'Thêm'}
      done={type ? 'Đã lưu thay đổi' : `Đã thêm ${name.trim()}`}
      validate={validate}
      save={() => (type ? placeTypeApi.update(ws, type.id, common) : placeTypeApi.create(ws, { ...common, code }))}
      onClose={onClose}
    >
      {type ? (
        <p className="text-sm text-muted-foreground">
          Mã <span className="tabular-nums">{type.code}</span> không đổi được sau khi tạo.
        </p>
      ) : null}
      <TextField label="Tên" required value={name} onChange={(event) => setName(event.target.value)} error={errors.name} />
      {!type &&
        (ownCode == null ? (
          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between gap-2 text-sm">
              <span className="text-muted-foreground">{`Mã: ${code || '—'}`}</span>
              <Button type="button" variant="ghost" size="sm" onClick={() => setOwnCode(code)}>
                Tự đặt mã
              </Button>
            </div>
            {errors.code && <p className="text-sm text-destructive">{errors.code}</p>}
          </div>
        ) : (
          <TextField
            label="Mã"
            required
            autoComplete="off"
            description="Ví dụ KHO_LANH; dùng để tích hợp, không đổi được sau khi tạo."
            value={ownCode}
            onChange={(event) => setOwnCode(event.target.value.toUpperCase())}
            error={errors.code}
          />
        ))}
      <TextField label="Mô tả" value={description} onChange={(event) => setDescription(event.target.value)} error={errors.description} />
      <TextField
        label="Thứ tự"
        inputMode="numeric"
        description="Số nhỏ đứng trước trong các danh sách chọn."
        value={sortOrder}
        onChange={(event) => setSortOrder(event.target.value)}
        error={errors.sortOrder}
      />
    </CatalogEntryDialog>
  )
}
