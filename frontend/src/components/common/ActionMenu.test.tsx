import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { PencilIcon, Trash2Icon } from 'lucide-react'
import { expect, test, vi } from 'vitest'

import { ActionMenu } from './ActionMenu'

test('listsItsActionsAndSkipsTheMissingOnes', async () => {
  const user = userEvent.setup()
  const onEdit = vi.fn()
  render(
    <ActionMenu
      label="Thao tác với Lan"
      groups={[
        [{ label: 'Sửa', icon: PencilIcon, onSelect: onEdit }, false],
        [{ label: 'Xoá', icon: Trash2Icon, destructive: true, onSelect: vi.fn() }],
      ]}
    />,
  )
  await user.click(screen.getByRole('button', { name: 'Thao tác với Lan' }))
  expect((await screen.findAllByRole('menuitem')).map((item) => item.textContent)).toEqual(['Sửa', 'Xoá'])
  expect(screen.getAllByRole('separator')).toHaveLength(1)
  await user.click(screen.getByRole('menuitem', { name: 'Sửa' }))
  expect(onEdit).toHaveBeenCalledOnce()
})

test('anEmptyGroupLeavesNoSeparator', async () => {
  const user = userEvent.setup()
  render(<ActionMenu label="Thao tác khác" groups={[[false], [{ label: 'Xoá', icon: Trash2Icon, onSelect: vi.fn() }]]} />)
  await user.click(screen.getByRole('button', { name: 'Thao tác khác' }))
  expect(await screen.findByRole('menuitem', { name: 'Xoá' })).toBeInTheDocument()
  expect(screen.queryByRole('separator')).not.toBeInTheDocument()
})
