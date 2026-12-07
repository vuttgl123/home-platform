import { PlusIcon } from 'lucide-react'
import { useState } from 'react'

import { FilterTabs } from '@/components/data/FilterTabs'
import { SelectField } from '@/components/form/SelectField'
import { SwitchField } from '@/components/form/SwitchField'
import { TextareaField } from '@/components/form/TextareaField'
import { TextField } from '@/components/form/TextField'
import { Section } from '@/components/page/Section'
import { Button } from '@/components/ui/button'

import { fieldDefApi } from '../api'
import { suggestFieldKey } from '../fieldKeys'
import { useAllFieldDefs, useItemCategories, usePlaceTypes } from '../queries'
import type { FieldDef, FieldTarget } from '../types'
import { CatalogEntryDialog } from './CatalogEntryDialog'
import { CatalogTable } from './CatalogTable'

const TARGETS: { value: FieldTarget; label: string; everything: string }[] = [
  { value: 'PLACE', label: 'Địa điểm', everything: 'Mọi địa điểm' },
  { value: 'PERSON', label: 'Người', everything: 'Mọi người' },
  { value: 'ITEM', label: 'Đồ đạc', everything: 'Mọi món đồ' },
]

const DATA_TYPES: { value: FieldDef['dataType']; label: string }[] = [
  { value: 'TEXT', label: 'Chữ' },
  { value: 'NUMBER', label: 'Số' },
  { value: 'BOOLEAN', label: 'Có/Không' },
  { value: 'DATE', label: 'Ngày' },
  { value: 'SELECT', label: 'Chọn từ danh sách' },
]

const KEY = /^[a-z][a-z0-9_]*$/

/** Các phạm vi chọn được cho một đích: "mọi …" (`0`), rồi từng loại địa điểm hay nhóm đồ đang dùng. */
function useScopes(ws: string, target: FieldTarget, keepId?: string) {
  const types = usePlaceTypes(ws).data ?? []
  const categories = useItemCategories(ws).data ?? []
  const owners = target === 'PLACE' ? types : target === 'ITEM' ? categories : []
  const everything = TARGETS.find((option) => option.value === target)!.everything
  return [
    { id: '0', name: everything },
    ...owners
      .filter((owner) => owner.status === 'ACTIVE' || owner.id === keepId)
      .map((owner) => ({ id: owner.id, name: owner.name })),
  ]
}

/** Phần "Mục tuỳ biến": thông tin thêm do không gian tự định nghĩa cho địa điểm, người, đồ đạc. */
export function FieldDefSection({ ws }: { ws: string }) {
  const [target, setTarget] = useState<FieldTarget>('PLACE')
  const defs = useAllFieldDefs(ws, target)
  const types = usePlaceTypes(ws).data ?? []
  const categories = useItemCategories(ws).data ?? []
  const [editing, setEditing] = useState<FieldDef | 'new' | null>(null)
  const everything = TARGETS.find((option) => option.value === target)!.everything
  const scopeName = (def: FieldDef) =>
    def.typeId === '0'
      ? everything
      : ((target === 'PLACE' ? types : categories).find((owner) => owner.id === def.typeId)?.name ?? '…')

  return (
    <Section
      title="Mục tuỳ biến"
      description="Thông tin thêm mà mỗi bản ghi có thể điền, cho mọi bản ghi hoặc riêng một loại, một nhóm."
      actions={
        <Button variant="outline" onClick={() => setEditing('new')}>
          <PlusIcon aria-hidden="true" />
          Thêm mục
        </Button>
      }
    >
      <FilterTabs label="Mục tuỳ biến của" tabs={TARGETS} value={target} onChange={setTarget} />
      <CatalogTable
        ws={ws}
        label="Mục tuỳ biến"
        query={defs}
        empty="Chưa có mục tuỳ biến nào."
        columns={[
          { header: 'Nhãn', phone: 'title', className: 'font-medium', cell: (def) => def.label },
          { header: 'Khoá', className: 'text-xs tabular-nums', cell: (def) => def.fieldKey },
          { header: 'Kiểu', cell: (def) => DATA_TYPES.find((type) => type.value === def.dataType)?.label },
          { header: 'Áp dụng cho', cell: scopeName },
          { header: 'Bắt buộc', cell: (def) => (def.required ? 'Có' : 'Không') },
          { header: 'Nhắc', cell: (def) => (def.remindDays != null ? `trước ${def.remindDays} ngày` : null) },
        ]}
        nameOf={(def) => def.label}
        setArchived={(def, archived) => (archived ? fieldDefApi.archive(ws, def.id) : fieldDefApi.unarchive(ws, def.id))}
        onEdit={setEditing}
      />
      {editing && (
        <FieldDefDialog
          ws={ws}
          target={target}
          def={editing === 'new' ? null : editing}
          scopeName={editing === 'new' ? undefined : scopeName(editing)}
          onClose={() => setEditing(null)}
        />
      )}
    </Section>
  )
}

/** Số ngày nhắc trước khi bật nhắc cho một mục kiểu ngày. */
const DEFAULT_REMIND_DAYS = 30

/** Lỗi của danh sách lựa chọn (mỗi dòng một lựa chọn), hoặc `null` nếu hợp lệ. */
function optionsError(options: string[]): string | null {
  if (options.length === 0) return 'Nhập ít nhất một lựa chọn, mỗi dòng một lựa chọn'
  if (options.length > 100) return 'Tối đa 100 lựa chọn'
  if (options.some((option) => option.length > 100)) return 'Mỗi lựa chọn tối đa 100 ký tự'
  if (new Set(options.map((option) => option.toLocaleLowerCase('vi'))).size !== options.length) {
    return 'Các lựa chọn không được trùng nhau'
  }
  return null
}

function FieldDefDialog({
  ws,
  target,
  def,
  scopeName,
  onClose,
}: {
  ws: string
  target: FieldTarget
  def: FieldDef | null
  scopeName?: string
  onClose: () => void
}) {
  const scopes = useScopes(ws, target)
  const [scope, setScope] = useState('0')
  const [label, setLabel] = useState(def?.label ?? '')
  const [key, setKey] = useState(def?.fieldKey ?? '')
  // Khoá đi theo nhãn cho tới khi người dùng tự sửa khoá.
  const [keyTouched, setKeyTouched] = useState(false)
  const [dataType, setDataType] = useState<FieldDef['dataType']>(def?.dataType ?? 'TEXT')
  const [optionsText, setOptionsText] = useState((def?.options ?? []).join('\n'))
  const [required, setRequired] = useState(def?.required ?? false)
  // Mục kiểu ngày có thể nhắc trong Việc cần làm (spec Đợt 8, L4); bật lên thì mặc định trước 30 ngày.
  const [remind, setRemind] = useState(def?.remindDays != null)
  const [remindDays, setRemindDays] = useState(String(def?.remindDays ?? DEFAULT_REMIND_DAYS))
  const [sortOrder, setSortOrder] = useState(def ? String(def.sortOrder) : '')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const reminding = dataType === 'DATE' && remind
  const options = optionsText
    .split('\n')
    .map((option) => option.trim())
    .filter((option) => option !== '')

  function validate() {
    const next: Record<string, string> = {}
    if (label.trim() === '') next.label = 'Nhập nhãn'
    if (label.length > 100) next.label = 'Tối đa 100 ký tự'
    if (!def && !KEY.test(key)) next.key = 'Bắt đầu bằng chữ thường; chỉ chữ thường không dấu, số và _'
    if (!def && key.length > 50) next.key = 'Tối đa 50 ký tự'
    if (dataType === 'SELECT') {
      const problem = optionsError(options)
      if (problem) next.options = problem
    }
    if (sortOrder !== '' && !/^-?\d+$/.test(sortOrder)) next.sortOrder = 'Một số nguyên'
    if (reminding && !(/^\d+$/.test(remindDays.trim()) && Number(remindDays) >= 1 && Number(remindDays) <= 365)) {
      next.remindDays = 'Số nguyên từ 1 tới 365'
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  function save() {
    const common = {
      label: label.trim(),
      options: dataType === 'SELECT' ? options : undefined,
      required,
      sortOrder: sortOrder === '' ? undefined : Number(sortOrder),
      remindDays: reminding ? Number(remindDays) : undefined,
    }
    return def
      ? fieldDefApi.update(ws, def.id, common)
      : fieldDefApi.create(ws, { ...common, target, typeId: scope, fieldKey: key, dataType })
  }

  return (
    <CatalogEntryDialog
      ws={ws}
      title={def ? 'Sửa mục tuỳ biến' : 'Thêm mục tuỳ biến'}
      submitLabel={def ? 'Lưu' : 'Thêm'}
      done={def ? 'Đã lưu thay đổi' : `Đã thêm ${label.trim()}`}
      validate={validate}
      save={save}
      onClose={onClose}
    >
      {def ? (
        <div className="flex flex-col gap-1 rounded-lg border bg-muted/40 px-3 py-2 text-sm">
          <span>
            Khoá <span className="tabular-nums">{def.fieldKey}</span> · {DATA_TYPES.find((type) => type.value === def.dataType)?.label} ·{' '}
            {scopeName}
          </span>
          <span className="text-muted-foreground">
            Khoá, kiểu và phạm vi không đổi được sau khi tạo; muốn đổi thì lưu trữ mục này rồi tạo mục mới.
          </span>
        </div>
      ) : (
        <SelectField
          label="Áp dụng cho"
          value={scope}
          onChange={(event) => setScope(event.target.value)}
          options={scopes.map((option) => ({ value: option.id, label: option.name }))}
        />
      )}
      <TextField
        label="Nhãn"
        required
        autoComplete="off"
        value={label}
        onChange={(event) => {
          setLabel(event.target.value)
          if (!def && !keyTouched) setKey(suggestFieldKey(event.target.value))
        }}
        error={errors.label}
      />
      {!def && (
        <>
          <TextField
            label="Khoá"
            required
            autoComplete="off"
            description="Tên máy đọc, dùng trong dữ liệu; không đổi được sau khi tạo."
            value={key}
            onChange={(event) => {
              setKeyTouched(true)
              setKey(event.target.value)
            }}
            error={errors.key}
          />
          <SelectField
            label="Kiểu"
            value={dataType}
            onChange={(event) => setDataType(event.target.value as FieldDef['dataType'])}
            options={DATA_TYPES}
          />
        </>
      )}
      {dataType === 'SELECT' && (
        <TextareaField
          label="Lựa chọn"
          rows={4}
          description="Mỗi dòng một lựa chọn. Bớt một lựa chọn không đổi dữ liệu đã có."
          value={optionsText}
          onChange={(event) => setOptionsText(event.target.value)}
          error={errors.options}
        />
      )}
      <SwitchField label="Bắt buộc" checked={required} onChange={setRequired} />
      {dataType === 'DATE' && <SwitchField label="Nhắc trong Việc cần làm" checked={remind} onChange={setRemind} />}
      {reminding && (
        <TextField
          label="Nhắc trước (ngày)"
          inputMode="numeric"
          description="Giá trị ngày của mục này vào Việc cần làm từ bấy nhiêu ngày trước."
          value={remindDays}
          onChange={(event) => setRemindDays(event.target.value)}
          error={errors.remindDays}
        />
      )}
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
