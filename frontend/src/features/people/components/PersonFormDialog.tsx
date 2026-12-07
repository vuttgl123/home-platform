import { zodResolver } from '@hookform/resolvers/zod'
import { useId, useState } from 'react'
import { useForm, type Resolver } from 'react-hook-form'
import { Link, useNavigate } from 'react-router'

import type { ApiError } from '@/api'
import { DialogForm } from '@/components/form/DialogForm'
import { FormDialog } from '@/components/form/FormDialog'
import { SelectField } from '@/components/form/SelectField'
import { applyServerErrors } from '@/components/form/serverErrors'
import { TextareaField } from '@/components/form/TextareaField'
import { TextField } from '@/components/form/TextField'
import { useReload } from '@/components/form/useReload'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { toast } from '@/components/ui/toast'
import { AttributeFields, useFieldDefs, type FieldDef } from '@/features/catalog'

import { GENDER_LABEL } from '../labels'
import { useCreatePerson, useFetchFreshPerson, useUpdatePerson } from '../queries'
import type { PersonDetail } from '../types'
import {
  duplicateDocumentOwner,
  emptyPersonForm,
  personFormSchema,
  personFormValues,
  personPayload,
  type PersonFormValues,
} from './personForm'

type Mode = { mode: 'create'; initialName?: string } | { mode: 'edit'; person: PersonDetail }

const NO_DEFS: FieldDef[] = []
const FIXED_FIELDS = new Set(['fullName', 'phone', 'email', 'gender', 'dateOfBirth', 'idType', 'idNumber', 'note'])
const GENDER_OPTIONS = [{ value: '', label: '—' }, ...Object.entries(GENDER_LABEL).map(([value, label]) => ({ value, label }))]
const DOCUMENT_TYPES = ['CCCD', 'CMND', 'Hộ chiếu']

/**
 * Hộp thoại thêm hoặc sửa hồ sơ một người. Thêm xong thì tới trang của người đó, trừ khi nơi gọi
 * tự xử lý (`onSaved`, ví dụ form người ở cần người vừa tạo).
 */
export function PersonFormDialog({
  ws,
  open,
  onOpenChange,
  onSaved,
  ...mode
}: {
  ws: string
  open: boolean
  onOpenChange: (open: boolean) => void
  onSaved?: (person: PersonDetail) => void
} & Mode) {
  return (
    <FormDialog open={open} onOpenChange={onOpenChange} title={mode.mode === 'create' ? 'Thêm người' : 'Sửa hồ sơ'}>
      <PersonForm ws={ws} onDone={() => onOpenChange(false)} onSaved={onSaved} {...mode} />
    </FormDialog>
  )
}

function PersonForm({
  ws,
  onDone,
  onSaved,
  ...mode
}: { ws: string; onDone: () => void; onSaved?: (person: PersonDetail) => void } & Mode) {
  const navigate = useNavigate()
  const [base, setBase] = useState(mode.mode === 'edit' ? mode.person : null)
  const fieldDefs = useFieldDefs(ws, 'PERSON', '0')
  const defs = fieldDefs.data ?? NO_DEFS
  const form = useForm<PersonFormValues>({
    resolver: zodResolver(personFormSchema(defs)) as Resolver<PersonFormValues>,
    defaultValues: base ? personFormValues(base, []) : emptyPersonForm(mode.mode === 'create' ? mode.initialName : ''),
  })
  const create = useCreatePerson(ws)
  const update = useUpdatePerson(ws)
  const fetchFresh = useFetchFreshPerson(ws)
  const [formErrors, setFormErrors] = useState<string[]>([])
  const [duplicateOf, setDuplicateOf] = useState<string | null>(null)
  const [conflict, setConflict] = useState(false)
  const activeKeys = new Set(defs.filter((def) => def.status === 'ACTIVE').map((def) => def.fieldKey))
  const isField = (name: string) =>
    FIXED_FIELDS.has(name) || (name.startsWith('attributes.') && activeKeys.has(name.slice('attributes.'.length)))

  function onError(error: ApiError) {
    if (error.isVersionConflict) {
      setConflict(true)
      return
    }
    const owner = error.status === 409 ? duplicateDocumentOwner(error.detail) : null
    if (owner) {
      setDuplicateOf(owner)
      return
    }
    setFormErrors(applyServerErrors(error, (name, value) => form.setError(name as keyof PersonFormValues, value), isField))
  }

  const reload = useReload(async () => {
    if (!base) return
    const fresh = await fetchFresh(base.id)
    setBase(fresh)
    form.reset(personFormValues(fresh, defs), { keepDirtyValues: true })
    setConflict(false)
    update.reset()
  })

  const submit = form.handleSubmit((values) => {
    setFormErrors([])
    setDuplicateOf(null)
    const body = personPayload(values, defs, base)
    const done = (person: PersonDetail, created: boolean) => {
      toast.add({ title: created ? `Đã thêm ${person.fullName}` : 'Đã lưu thay đổi', type: 'success' })
      onDone()
      if (onSaved) {
        onSaved(person)
      } else if (created) {
        void navigate(`/w/${ws}/people/${person.id}`)
      }
    }
    if (base) {
      update.mutate(
        // Lệnh sửa ghi đè cả bản ghi: gửi lại cả ảnh đại diện, thứ form không có ô.
        { id: base.id, body: { ...body, version: base.version, avatarFileId: base.avatarFileId ?? undefined } },
        { onSuccess: (person) => done(person, false), onError },
      )
    } else {
      create.mutate(body, { onSuccess: (person) => done(person, true), onError })
    }
  })

  const { errors } = form.formState
  const pending = create.isPending || update.isPending
  const documentListId = useId()

  return (
    <DialogForm
      onSubmit={submit}
      onCancel={onDone}
      submitLabel={base ? 'Lưu' : 'Thêm'}
      pending={pending}
      disabled={!fieldDefs.isSuccess}
      conflict={conflict ? reload : null}
      errors={formErrors}
      notice={
        duplicateOf && (
          <Alert variant="destructive">
            <AlertDescription>
              <p>
                Đã có người mang giấy tờ này.{' '}
                <Link to={`/w/${ws}/people/${duplicateOf}`} className="font-medium underline underline-offset-4" onClick={onDone}>
                  Mở hồ sơ đã có
                </Link>
              </p>
            </AlertDescription>
          </Alert>
        )
      }
    >
      <TextField label="Họ tên" required autoComplete="off" error={errors.fullName?.message} {...form.register('fullName')} />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Số điện thoại" type="tel" error={errors.phone?.message} {...form.register('phone')} />
        <TextField label="Email" type="email" error={errors.email?.message} {...form.register('email')} />
        <SelectField label="Giới tính" options={GENDER_OPTIONS} {...form.register('gender')} />
        <TextField label="Ngày sinh" type="date" error={errors.dateOfBirth?.message} {...form.register('dateOfBirth')} />
        <TextField
          label="Loại giấy tờ"
          list={documentListId}
          autoComplete="off"
          error={errors.idType?.message}
          {...form.register('idType')}
        />
        <TextField label="Số giấy tờ" autoComplete="off" error={errors.idNumber?.message} {...form.register('idNumber')} />
      </div>
      <datalist id={documentListId}>
        {DOCUMENT_TYPES.map((type) => (
          <option key={type} value={type} />
        ))}
      </datalist>
      <TextareaField label="Ghi chú" rows={3} error={errors.note?.message} {...form.register('note')} />
      <AttributeFields defs={defs} control={form.control} stored={base?.attributes} />
    </DialogForm>
  )
}
