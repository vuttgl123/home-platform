import { MapPinPlusIcon } from 'lucide-react'
import { useState } from 'react'

import { Toolbar } from '@/components/page/Section'
import { Stack } from '@/components/page/Stack'
import { Button } from '@/components/ui/button'
import type { PersonDetail } from '@/features/people'

import { useOwnershipsOfPerson } from '../queries'
import type { Ownership } from '../types'
import { OwnershipActions } from './OwnershipActions'
import { OwnershipFormDialog } from './OwnershipFormDialog'
import { OwnershipList } from './OwnershipList'

/** Tab "Sở hữu" của một người: những chỗ họ đang và đã sở hữu, mới nhất trước. */
export function PersonOwnershipsTab({ ws, person }: { ws: string; person: PersonDetail }) {
  const owned = useOwnershipsOfPerson(ws, person.id)
  const [adding, setAdding] = useState(false)
  return (
    <Stack>
      <Toolbar
        actions={
          <Button onClick={() => setAdding(true)}>
            <MapPinPlusIcon aria-hidden="true" />
            Thêm chỗ sở hữu
          </Button>
        }
      />
      <OwnershipList
        ws={ws}
        label="Chỗ sở hữu"
        list={owned}
        show="place"
        showStatus
        empty="Chưa sở hữu chỗ nào."
        actions={(row: Ownership) => <OwnershipActions ws={ws} row={row} />}
      />
      <OwnershipFormDialog
        ws={ws}
        mode="create"
        person={{ id: person.id, fullName: person.fullName }}
        open={adding}
        onOpenChange={setAdding}
      />
    </Stack>
  )
}
