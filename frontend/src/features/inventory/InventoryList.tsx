import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ClipboardListIcon, PlusIcon } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'

import { refreshAfterWrites, useCursorList, type ApiError } from '@/api'
import { ButtonLink } from '@/components/common/ButtonLink'
import { CursorListView } from '@/components/data/CursorListView'
import { RowList } from '@/components/data/RowList'
import { ToneBadge } from '@/components/data/ToneBadge'
import { EmptyState } from '@/components/feedback/EmptyState'
import { DialogForm } from '@/components/form/DialogForm'
import { FormDialog } from '@/components/form/FormDialog'
import { TextField } from '@/components/form/TextField'
import { PageHeader } from '@/components/page/PageHeader'
import { Stack } from '@/components/page/Stack'
import { Button } from '@/components/ui/button'
import type { PersonSummary } from '@/features/people'
import { PlaceField, type PlaceSearchResult } from '@/features/places'
import { WorkPersonField } from '@/features/work'
import { formatDateTime } from '@/lib/format'

import { createInventory, listInventories, INVENTORY_STATUS } from './api'

export function InventoryListPage() {
  const { workspaceId: ws = '' } = useParams()
  const [open, setOpen] = useState(false)
  const list = useCursorList({ queryKey: ['inventories', ws], fetchPage: (cursor) => listInventories(ws, cursor), meta: { refreshAfterWrites: true } })
  return <Stack>
    <PageHeader title="Kiểm kê" description="Đếm đồ tại chỗ, đối chiếu chênh lệch và ghi kết quả theo từng đợt."
      actions={<><ButtonLink to={`/w/${ws}/inventories/labels`} variant="outline">In tem QR</ButtonLink>
        <ButtonLink to={`/w/${ws}/inventories/scan`} variant="outline">Tra tem QR</ButtonLink>
        <Button onClick={() => setOpen(true)}><PlusIcon aria-hidden /> Mở đợt kiểm</Button></>} />
    <CursorListView list={list} empty={<EmptyState icon={ClipboardListIcon} title="Chưa có đợt kiểm kê" />}>
      {(rows) => <RowList>{rows.map((row) => <li key={row.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm">
        <div><Link className="font-medium hover:underline" to={`/w/${ws}/inventories/${row.id}`}>{row.name}</Link><p className="text-muted-foreground">Mốc đối chiếu {formatDateTime(row.snapshotAt)}</p></div>
        <ToneBadge tone={row.status === 'CONFIRMED' ? 'success' : 'neutral'}>{INVENTORY_STATUS[row.status]}</ToneBadge>
      </li>)}</RowList>}
    </CursorListView>
    {open && <OpenInventoryDialog ws={ws} onClose={() => setOpen(false)} />}
  </Stack>
}

function OpenInventoryDialog({ ws, onClose }: { ws: string; onClose: () => void }) {
  const client = useQueryClient()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [inspector, setInspector] = useState<PersonSummary | null>(null)
  const [manager, setManager] = useState<PersonSummary | null>(null)
  const [places, setPlaces] = useState<PlaceSearchResult[]>([])
  const create = useMutation({ mutationFn: (body: Parameters<typeof createInventory>[1]) => createInventory(ws, body), onSuccess: (view) => {
    refreshAfterWrites(client); void navigate(`/w/${ws}/inventories/${view.inventory.id}`)
  } })
  return <FormDialog open onOpenChange={(open) => !open && onClose()} title="Mở đợt kiểm kê">
    <DialogForm onSubmit={(event) => { event.preventDefault(); if (inspector && manager && name.trim() && places.length) create.mutate({
      name: name.trim(), placeIds: places.map((place) => place.id), inspectorId: inspector.id, managerId: manager.id,
    }) }} onCancel={onClose} submitLabel="Mở đợt kiểm" disabled={!name.trim() || !inspector || !manager || !places.length} pending={create.isPending}
      errors={create.error ? [(create.error as ApiError).detail ?? create.error.message] : []}>
      <TextField label="Tên đợt kiểm kê" value={name} onChange={(event) => setName(event.target.value)} maxLength={200} required />
      <PlaceField ws={ws} label="Phạm vi kiểm kê" searchLabel="Tìm phòng cần kiểm" value={null} exclude={places.map((place) => place.id)}
        onChange={(place) => { if (place && !places.some((row) => row.id === place.id)) setPlaces([...places, place]) }} />
      {places.length > 0 && <ul className="flex flex-wrap gap-2" aria-label="Các phòng đã chọn">{places.map((place) => <li key={place.id}>
        <Button type="button" variant="outline" size="sm" onClick={() => setPlaces(places.filter((row) => row.id !== place.id))}>{place.name} ×</Button>
      </li>)}</ul>}
      <WorkPersonField ws={ws} label="Người kiểm kê" value={inspector} onChange={setInspector} />
      <WorkPersonField ws={ws} label="Người duyệt" value={manager} onChange={setManager} />
    </DialogForm>
  </FormDialog>
}
