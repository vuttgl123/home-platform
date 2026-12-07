import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

import { DialogForm } from '@/components/form/DialogForm'
import { FormError } from '@/components/form/FormError'
import { TextField } from '@/components/form/TextField'
import { Button } from '@/components/ui/button'

import { useCreateWorkspace } from '../queries'
import type { Workspace } from '../types'

const schema = z.object({
  name: z.string().trim().min(1, 'Nhập tên không gian').max(150, 'Tối đa 150 ký tự'),
})

/**
 * Form tạo một không gian.
 * @param onCreated gọi với không gian vừa tạo
 * @param onCancel có khi form nằm trong một hộp thoại: nút "Huỷ" đóng hộp
 */
export function WorkspaceForm({
  onCreated,
  onCancel,
}: {
  onCreated: (workspace: Workspace) => void
  onCancel?: () => void
}) {
  const createWorkspace = useCreateWorkspace()
  const form = useForm({ resolver: zodResolver(schema), defaultValues: { name: '' } })

  const submit = form.handleSubmit(({ name }) => createWorkspace.mutate({ name }, { onSuccess: onCreated }))
  const submitLabel = createWorkspace.isPending ? 'Đang chuẩn bị…' : 'Tạo không gian'
  const errors = createWorkspace.error ? [createWorkspace.error.detail] : []
  const nameField = (
    <TextField
      label="Tên không gian"
      placeholder="Ví dụ: Nhà An, Chung cư Hoà Bình"
      autoComplete="off"
      error={form.formState.errors.name?.message}
      {...form.register('name')}
    />
  )

  if (onCancel) {
    return (
      <DialogForm onSubmit={submit} onCancel={onCancel} submitLabel={submitLabel} pending={createWorkspace.isPending} errors={errors}>
        {nameField}
      </DialogForm>
    )
  }
  return (
    <form className="flex flex-col gap-4" noValidate onSubmit={submit}>
      {nameField}
      <FormError messages={errors} />
      <Button type="submit" disabled={createWorkspace.isPending}>
        {submitLabel}
      </Button>
    </form>
  )
}
