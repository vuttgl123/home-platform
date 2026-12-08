import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'

import type { ApiError } from '@/api'
import { CheckField } from '@/components/form/CheckField'
import { ChoiceList } from '@/components/form/ChoiceList'
import { DialogForm } from '@/components/form/DialogForm'
import { FormDialog } from '@/components/form/FormDialog'
import { MoneyField } from '@/components/form/MoneyField'
import { TextareaField } from '@/components/form/TextareaField'
import { TextField } from '@/components/form/TextField'
import { useReload } from '@/components/form/useReload'
import { Field, FieldLabel } from '@/components/ui/field'
import { toast } from '@/components/ui/toast'
import { useFetchFreshItem, type ItemDetail } from '@/features/items'
import { todayInBusinessZone } from '@/lib/dates'
import { groupDigits, parseMoneyText } from '@/lib/money'

import { MAINTENANCE_KIND_LABEL } from '../labels'
import { useCreateMaintenance, useUpdateMaintenance } from '../queries'
import type { MaintenanceEntry, MaintenanceKind } from '../types'
import { maintenanceFormSchema, STALE_ENTRY, type MaintenanceFormValues } from './maintenanceForm'

const KINDS = (['REPAIR', 'SERVICE'] as const).map((kind) => ({ id: kind, label: MAINTENANCE_KIND_LABEL[kind] }))

/**
 * Hộp thoại ghi một lần sửa hay bảo trì, hoặc sửa một dòng đã ghi. Món đang hỏng thì mặc định là sửa chữa
 * và đánh sẵn "Đã sửa xong", để một lần lưu vừa ghi nhật ký vừa đưa món về dùng lại (spec Đợt 8, L2).
 */
export function MaintenanceDialog({
  ws,
  item,
  entry,
  open,
  onOpenChange,
}: {
  ws: string
  item: ItemDetail
  entry?: MaintenanceEntry
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  return (
    <FormDialog open={open} onOpenChange={onOpenChange} title={entry ? 'Sửa dòng bảo trì' : 'Ghi bảo trì'} description={item.name}>
      <MaintenanceForm ws={ws} item={item} entry={entry} onDone={() => onOpenChange(false)} />
    </FormDialog>
  )
}

function MaintenanceForm({ ws, item, entry, onDone }: { ws: string; item: ItemDetail; entry?: MaintenanceEntry; onDone: () => void }) {
  const [formErrors, setFormErrors] = useState<string[]>([])
  const [itemVersion, setItemVersion] = useState(item.version)
  const [stale, setStale] = useState(false)
  const fetchFresh = useFetchFreshItem(ws)
  const create = useCreateMaintenance(ws)
  const update = useUpdateMaintenance(ws)
  const form = useForm<MaintenanceFormValues>({
    resolver: zodResolver(maintenanceFormSchema),
    defaultValues: entry
      ? {
          kind: entry.kind,
          doneOn: entry.doneOn,
          work: entry.work,
          doneBy: entry.doneBy ?? '',
          cost: entry.cost != null ? groupDigits(entry.cost) : '',
          note: entry.note ?? '',
          markFixed: false,
        }
      : {
          kind: item.status === 'BROKEN' ? 'REPAIR' : 'SERVICE',
          doneOn: todayInBusinessZone(),
          work: '',
          doneBy: '',
          cost: '',
          note: '',
          markFixed: true,
        },
  })
  const kind = useWatch({ control: form.control, name: 'kind' })
  const markFixed = useWatch({ control: form.control, name: 'markFixed' })
  const canMarkFixed = !entry && item.status === 'BROKEN' && kind === 'REPAIR'

  const reload = useReload(async () => {
    setItemVersion((await fetchFresh(item.id)).version)
    setStale(false)
  })

  const submit = form.handleSubmit(async (values) => {
    setFormErrors([])
    const cost = parseMoneyText(values.cost)
    const content = {
      kind: values.kind,
      doneOn: values.doneOn,
      work: values.work.trim(),
      ...(values.doneBy.trim() ? { doneBy: values.doneBy.trim() } : {}),
      ...(cost != null ? { cost } : {}),
      ...(values.note.trim() ? { note: values.note.trim() } : {}),
    }
    try {
      if (entry) {
        await update.mutateAsync({ id: entry.id, body: { version: entry.version, ...content } })
        toast.add({ title: 'Đã lưu thay đổi', type: 'success' })
      } else {
        const fixed = canMarkFixed && values.markFixed
        await create.mutateAsync({ itemId: item.id, ...content, ...(fixed ? { markFixed: true, itemVersion } : {}) })
        toast.add({ title: fixed ? `Đã ghi và chuyển ${item.name} về Đang dùng` : 'Đã ghi bảo trì', type: 'success' })
      }
      onDone()
    } catch (error) {
      const apiError = error as ApiError
      if (apiError.isVersionConflict && !entry) {
        setStale(true)
      } else {
        setFormErrors([apiError.isVersionConflict ? STALE_ENTRY : (apiError.detail ?? String(error))])
      }
    }
  })

  const { errors } = form.formState
  return (
    <DialogForm
      onSubmit={submit}
      onCancel={onDone}
      submitLabel="Lưu"
      pending={create.isPending || update.isPending}
      conflict={stale ? reload : null}
      errors={formErrors}
    >
      <Field>
        <FieldLabel>Loại</FieldLabel>
        <ChoiceList
          inline
          label="Loại"
          choices={KINDS}
          value={kind}
          onChange={(value) => form.setValue('kind', value as MaintenanceKind)}
        />
      </Field>
      <TextField label="Ngày làm" type="date" required error={errors.doneOn?.message} {...form.register('doneOn')} />
      <TextField label="Việc đã làm" required autoComplete="off" error={errors.work?.message} {...form.register('work')} />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Người làm" autoComplete="off" error={errors.doneBy?.message} {...form.register('doneBy')} />
        <MoneyField form={form} name="cost" label="Chi phí" />
      </div>
      <TextareaField label="Ghi chú" rows={2} error={errors.note?.message} {...form.register('note')} />
      {canMarkFixed && (
        <CheckField
          label="Đã sửa xong, chuyển về Đang dùng"
          checked={markFixed}
          onChange={(checked) => form.setValue('markFixed', checked)}
        />
      )}
    </DialogForm>
  )
}
