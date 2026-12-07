import { DoorOpenIcon, PencilIcon, Trash2Icon } from 'lucide-react'
import { useState } from 'react'

import { ActionMenu } from '@/components/common/ActionMenu'

import type { Occupancy } from '../types'
import { DeleteOccupancyDialog } from './DeleteOccupancyDialog'
import { EndOccupancyDialog } from './EndOccupancyDialog'
import { OccupancyFormDialog } from './OccupancyFormDialog'

/** Menu thao tác của một dòng cư trú: chuyển đi (khi chưa rời), sửa, xoá dòng nhập nhầm. */
export function OccupancyActions({ ws, row }: { ws: string; row: Occupancy }) {
  const [dialog, setDialog] = useState<'end' | 'edit' | 'delete' | null>(null)
  const close = (open: boolean) => !open && setDialog(null)
  return (
    <>
      <ActionMenu
        label={`Thao tác với ${row.personFullName}`}
        groups={[
          [
            row.status !== 'PAST' && { label: 'Chuyển đi', icon: DoorOpenIcon, onSelect: () => setDialog('end') },
            { label: 'Sửa', icon: PencilIcon, onSelect: () => setDialog('edit') },
          ],
          [{ label: 'Xoá dòng nhập nhầm', icon: Trash2Icon, destructive: true, onSelect: () => setDialog('delete') }],
        ]}
      />
      <EndOccupancyDialog ws={ws} occupancy={row} open={dialog === 'end'} onOpenChange={close} />
      <OccupancyFormDialog ws={ws} mode="edit" occupancy={row} open={dialog === 'edit'} onOpenChange={close} />
      <DeleteOccupancyDialog ws={ws} occupancy={row} open={dialog === 'delete'} onOpenChange={close} />
    </>
  )
}
