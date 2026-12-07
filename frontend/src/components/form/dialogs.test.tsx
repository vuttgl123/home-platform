import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'

import { ApiError } from '@/api'
import { Toaster } from '@/components/ui/toast'

import { ConfirmDialog } from './ConfirmDialog'
import { DialogForm } from './DialogForm'
import { FormDialog } from './FormDialog'
import { useReload } from './useReload'
import { writeFailure } from './writeFailure'

/** Lỗi như `ApiError` của một lệnh ghi. */
function failure(detail: string, isVersionConflict = false) {
  return { detail, isVersionConflict } as ApiError
}

test('formDialogHasItsTitleAndAVietnameseCloseButton', async () => {
  const user = userEvent.setup()
  const onOpenChange = vi.fn()
  render(
    <FormDialog open onOpenChange={onOpenChange} title="Sửa món đồ" description="Đặt ở P101">
      <p>Nội dung</p>
    </FormDialog>,
  )
  expect(screen.getByRole('dialog', { name: 'Sửa món đồ' })).toHaveAccessibleDescription('Đặt ở P101')
  await user.click(screen.getByRole('button', { name: 'Đóng' }))
  expect(onOpenChange.mock.calls[0][0]).toBe(false)
})

test('dialogFormSubmitsAndCancels', async () => {
  const user = userEvent.setup()
  const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault())
  const onCancel = vi.fn()
  render(
    <DialogForm onSubmit={onSubmit} onCancel={onCancel} submitLabel="Lưu">
      <input aria-label="Tên" />
    </DialogForm>,
  )
  await user.type(screen.getByRole('textbox', { name: 'Tên' }), 'Tủ{Enter}')
  expect(onSubmit).toHaveBeenCalledOnce()
  await user.click(screen.getByRole('button', { name: 'Huỷ' }))
  expect(onCancel).toHaveBeenCalledOnce()
})

test('dialogFormLocksWhilePending', () => {
  render(
    <DialogForm onSubmit={vi.fn()} onCancel={vi.fn()} submitLabel="Lưu" pending>
      <p />
    </DialogForm>,
  )
  expect(screen.getByRole('button', { name: 'Lưu' })).toBeDisabled()
})

test('dialogFormOffersTheFreshVersionOnConflict', async () => {
  const user = userEvent.setup()
  const onReload = vi.fn()
  render(
    <DialogForm onSubmit={vi.fn()} onCancel={vi.fn()} submitLabel="Lưu" conflict={{ onReload, isReloading: false }} errors={['Tên trùng']}>
      <p />
    </DialogForm>,
  )
  expect(screen.getByText('Tên trùng')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Lưu' })).toBeDisabled()
  await user.click(screen.getByRole('button', { name: 'Tải bản mới' }))
  expect(onReload).toHaveBeenCalledOnce()
})

test('confirmDialogShowsWhyItWasRefused', () => {
  render(
    <ConfirmDialog
      open
      onOpenChange={vi.fn()}
      title="Xoá P101?"
      description="Chỉ dùng cho chỗ nhập nhầm."
      confirmLabel="Xoá"
      destructive
      error={failure('Vẫn còn người ở')}
      onConfirm={vi.fn()}
    />,
  )
  expect(screen.getByRole('alertdialog', { name: 'Xoá P101?' })).toBeInTheDocument()
  expect(screen.getByRole('alert')).toHaveTextContent('Vẫn còn người ở')
  expect(screen.getByRole('button', { name: 'Xoá' })).toBeEnabled()
})

test('confirmDialogOffersTheFreshVersionOnConflict', async () => {
  const user = userEvent.setup()
  const onReload = vi.fn()
  render(
    <ConfirmDialog
      open
      onOpenChange={vi.fn()}
      title="Xoá P101?"
      confirmLabel="Xoá"
      error={failure('Version lệch', true)}
      onReload={onReload}
      onConfirm={vi.fn()}
    />,
  )
  expect(screen.queryByText('Version lệch')).not.toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Xoá' })).toBeDisabled()
  await user.click(screen.getByRole('button', { name: 'Tải bản mới' }))
  expect(onReload).toHaveBeenCalledOnce()
})

test('confirmDialogClearsTheOldErrorWhenClosed', async () => {
  const user = userEvent.setup()
  const onClose = vi.fn()
  const onOpenChange = vi.fn()
  render(
    <ConfirmDialog open onOpenChange={onOpenChange} title="Xoá P101?" confirmLabel="Xoá" onConfirm={vi.fn()} onClose={onClose} />,
  )
  await user.click(screen.getByRole('button', { name: 'Huỷ' }))
  expect(onClose).toHaveBeenCalledOnce()
  expect(onOpenChange.mock.calls[0][0]).toBe(false)
})

test('writeFailureSplitsConflictsFromOtherErrors', () => {
  const reload = { onReload: vi.fn(), isReloading: false }
  expect(writeFailure(null, reload)).toEqual({ conflict: null, errors: [] })
  expect(writeFailure(failure('Vẫn còn người ở'), reload)).toEqual({ conflict: null, errors: ['Vẫn còn người ở'] })
  expect(writeFailure(failure('Version lệch', true), reload)).toEqual({ conflict: reload, errors: [] })
})

test('aFailedReloadSaysSoAndCanBeTriedAgain', async () => {
  const user = userEvent.setup()
  function Example() {
    const reload = useReload(() => Promise.reject(new Error('Mất kết nối')))
    return (
      <DialogForm onSubmit={vi.fn()} onCancel={vi.fn()} submitLabel="Lưu" conflict={reload}>
        <p />
      </DialogForm>
    )
  }
  render(
    <>
      <Example />
      <Toaster />
    </>,
  )
  await user.click(screen.getByRole('button', { name: 'Tải bản mới' }))
  expect((await screen.findAllByText('Chưa tải được bản mới. Mất kết nối')).length).toBeGreaterThan(0)
  expect(screen.getByRole('button', { name: 'Tải bản mới' })).toBeEnabled()
})
