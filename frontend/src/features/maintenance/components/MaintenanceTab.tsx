import { useQuery, useQueryClient } from '@tanstack/react-query'
import { PencilIcon, PlusIcon, Trash2Icon, WrenchIcon } from 'lucide-react'
import { useState } from 'react'
import { useLocation } from 'react-router'

import { ActionMenu } from '@/components/common/ActionMenu'
import { CursorListView } from '@/components/data/CursorListView'
import { RowList } from '@/components/data/RowList'
import { ToneBadge } from '@/components/data/ToneBadge'
import { deletedToast } from '@/components/feedback/deletedToast'
import { EmptyState } from '@/components/feedback/EmptyState'
import { Toolbar } from '@/components/page/Section'
import { Stack } from '@/components/page/Stack'
import { Button } from '@/components/ui/button'
import { toast } from '@/components/ui/toast'
import { COST_KINDS, useItemCosts } from '@/features/costs'
import type { ItemDetail } from '@/features/items'
import { formatDate } from '@/lib/format'
import { isId } from '@/lib/ids'
import { formatMoney } from '@/lib/money'
import { useOperationAnchor } from '@/lib/operation-navigation'

import { MAINTENANCE_KIND_LABEL, MAINTENANCE_KIND_TONE } from '../labels'
import { getMaintenance } from '../api'
import { undoDeleteMaintenance, useDeleteMaintenance, useMaintenance } from '../queries'
import type { MaintenanceEntry } from '../types'
import { MaintenanceDialog } from './MaintenanceDialog'

/** Tab "Bảo trì" của một món: nhật ký sửa chữa, bảo trì, mới làm trước (spec Đợt 8, mục 4.3). */
export function MaintenanceTab({ ws, item }: { ws: string; item: ItemDetail }) {
  const log = useMaintenance(ws, item.id)
  const { hash } = useLocation()
  const entryId = hash.startsWith('#maintenance-') ? hash.slice('#maintenance-'.length) : ''
  const fetchEntry = log.isLoaded && isId(entryId) && !log.items.some((entry) => entry.id === entryId)
  const linked = useQuery({ queryKey: ['maintenance', ws, item.id, 'linked', entryId], queryFn: () => getMaintenance(ws, entryId),
    enabled: fetchEntry, meta: { refreshAfterWrites: true } })
  const linkedEntry = fetchEntry && !linked.isError && linked.data?.itemId === item.id ? linked.data : undefined
  useOperationAnchor(linkedEntry ? [linkedEntry, ...log.items] : log.items)
  const [adding, setAdding] = useState(false)
  const [editing, setEditing] = useState<MaintenanceEntry | null>(null)

  const addButton = (
    <Button onClick={() => setAdding(true)}>
      <PlusIcon aria-hidden="true" />
      Ghi bảo trì
    </Button>
  )

  return (
    <Stack>
      <Toolbar actions={addButton}>
        <SpentLine ws={ws} itemId={item.id} />
      </Toolbar>
      {linkedEntry && <RowList><EntryRow ws={ws} entry={linkedEntry} onEdit={() => setEditing(linkedEntry)} /></RowList>}
      {fetchEntry && linked.isError && <p role="status" className="text-sm text-muted-foreground">Chưa tải được khoản bảo trì được liên kết.</p>}
      <CursorListView list={log} empty={<EmptyState icon={WrenchIcon} title="Chưa có lần sửa hay bảo trì nào" />}>
        {(entries) => (
          <RowList>
            {entries.map((entry) => (
              <EntryRow key={entry.id} ws={ws} entry={entry} onEdit={() => setEditing(entry)} />
            ))}
          </RowList>
        )}
      </CursorListView>
      <MaintenanceDialog ws={ws} item={item} open={adding} onOpenChange={setAdding} />
      {editing && (
        <MaintenanceDialog ws={ws} item={item} entry={editing} open onOpenChange={(open) => !open && setEditing(null)} />
      )}
    </Stack>
  )
}

/** Tiền sửa chữa, bảo trì đã chi cho món; chưa chi gì (hay chưa tải được) thì nói tab này là gì. */
function SpentLine({ ws, itemId }: { ws: string; itemId: string }) {
  const spent = useItemCosts(ws, itemId).data
  const parts = COST_KINDS.filter(({ kind }) => kind !== 'purchase' && spent && spent[kind] !== '0')
  return (
    <p className="text-sm text-muted-foreground">
      {spent && parts.length > 0
        ? `Đã chi: ${parts.map(({ kind, label }) => `${label} ${formatMoney(spent[kind])}`).join(', ')}`
        : 'Những lần sửa chữa và bảo trì định kỳ của món này.'}
    </p>
  )
}

function EntryRow({ ws, entry, onEdit }: { ws: string; entry: MaintenanceEntry; onEdit: () => void }) {
  const queryClient = useQueryClient()
  const remove = useDeleteMaintenance(ws)

  function deleteEntry() {
    remove.mutate(entry, {
      onSuccess: () => deletedToast({ name: entry.work, undo: () => undoDeleteMaintenance(queryClient, ws, entry) }),
      onError: (error) => toast.add({ title: error.detail ?? 'Không xoá được', type: 'error' }),
    })
  }

  return (
    <li id={`maintenance-${entry.id}`} className="flex scroll-mt-20 items-start gap-3 px-4 py-3 target:bg-accent/60">
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="tabular-nums text-muted-foreground">{formatDate(entry.doneOn)}</span>
          <ToneBadge tone={MAINTENANCE_KIND_TONE[entry.kind]}>{MAINTENANCE_KIND_LABEL[entry.kind]}</ToneBadge>
          {entry.cost != null && <span className="tabular-nums">{formatMoney(entry.cost)}</span>}
        </div>
        <p className="font-medium break-words">{entry.work}</p>
        {entry.doneBy && <p className="text-sm text-muted-foreground">Người làm: {entry.doneBy}</p>}
        {entry.note && <p className="text-sm whitespace-pre-line text-muted-foreground">{entry.note}</p>}
      </div>
      <ActionMenu
        label={`Thao tác với ${entry.work}`}
        groups={[
          [{ label: 'Sửa', icon: PencilIcon, onSelect: onEdit }],
          [{ label: 'Xoá', icon: Trash2Icon, destructive: true, onSelect: deleteEntry }],
        ]}
      />
    </li>
  )
}
