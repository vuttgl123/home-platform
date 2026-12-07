import { ArrowRightLeftIcon, CalendarXIcon, PencilIcon, Trash2Icon } from 'lucide-react'
import { useState } from 'react'

import { ActionMenu } from '@/components/common/ActionMenu'

import type { Ownership } from '../types'
import { DeleteOwnershipDialog } from './DeleteOwnershipDialog'
import { EndOwnershipDialog } from './EndOwnershipDialog'
import { OwnershipFormDialog } from './OwnershipFormDialog'
import { TransferOwnershipDialog } from './TransferOwnershipDialog'

type Action = 'transfer' | 'end' | 'edit' | 'delete'

/** Menu thao tác của một dòng sở hữu: chuyển nhượng và thôi sở hữu (khi chưa có ngày kết thúc), sửa, xoá dòng nhập nhầm. */
export function OwnershipActions({ ws, row }: { ws: string; row: Ownership }) {
  const [dialog, setDialog] = useState<Action | null>(null)
  const close = (open: boolean) => !open && setDialog(null)
  const ongoing = row.endDate == null
  return (
    <>
      <ActionMenu
        label={`Thao tác với ${row.personFullName}`}
        groups={[
          [
            ongoing && { label: 'Chuyển nhượng', icon: ArrowRightLeftIcon, onSelect: () => setDialog('transfer') },
            ongoing && { label: 'Thôi sở hữu', icon: CalendarXIcon, onSelect: () => setDialog('end') },
            { label: 'Sửa', icon: PencilIcon, onSelect: () => setDialog('edit') },
          ],
          [{ label: 'Xoá dòng nhập nhầm', icon: Trash2Icon, destructive: true, onSelect: () => setDialog('delete') }],
        ]}
      />
      <TransferOwnershipDialog ws={ws} ownership={row} open={dialog === 'transfer'} onOpenChange={close} />
      <EndOwnershipDialog ws={ws} ownership={row} open={dialog === 'end'} onOpenChange={close} />
      <OwnershipFormDialog ws={ws} mode="edit" ownership={row} open={dialog === 'edit'} onOpenChange={close} />
      <DeleteOwnershipDialog ws={ws} ownership={row} open={dialog === 'delete'} onOpenChange={close} />
    </>
  )
}
