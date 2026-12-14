import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'

import { refreshAfterWrites, type ApiError } from '@/api'
import { QueryListView } from '@/components/data/QueryListView'
import { RowList } from '@/components/data/RowList'
import { DialogForm } from '@/components/form/DialogForm'
import { FormDialog } from '@/components/form/FormDialog'
import { toast } from '@/components/ui/toast'
import type { PersonSummary } from '@/features/people'
import { PlaceField, type PlaceSearchResult } from '@/features/places'

import { assignResponsibility, listResponsibilities, type Responsibility } from './api'
import { WorkPersonField } from './WorkFields'

export function WorkResponsibilities({ ws, onClose }: { ws: string; onClose: () => void }) {
  const client = useQueryClient()
  const key = ['work-responsibilities', ws]
  const query = useQuery<Responsibility[], ApiError>({ queryKey: key, queryFn: () => listResponsibilities(ws) })
  const [place, setPlace] = useState<PlaceSearchResult | null>(null)
  const [coordinator, setCoordinator] = useState<PersonSummary | null>(null)
  const [person, setPerson] = useState<PersonSummary | null>(null)
  const assign = useMutation({ mutationFn: ({ placeId, coordinatorId, assigneeId }: { placeId: string; coordinatorId: string; assigneeId?: string }) =>
    assignResponsibility(ws, placeId, { coordinatorId, assigneeId }), onSuccess: (data) => {
    client.setQueryData(key, data)
    refreshAfterWrites(client)
    toast.add({ title: 'Đã lưu phân công mặc định', type: 'success' })
  } })
  return <FormDialog open onOpenChange={(open) => !open && onClose()} title="Phân công theo địa điểm">
    <DialogForm onSubmit={(event) => { event.preventDefault(); if (place && coordinator) assign.mutate({ placeId: place.id, coordinatorId: coordinator.id, assigneeId: person?.id }) }}
      onCancel={onClose} submitLabel="Lưu phân công" pending={assign.isPending} disabled={!place || !coordinator}
      errors={assign.error ? [(assign.error as ApiError).detail ?? assign.error.message] : []}>
      <QueryListView query={query} empty="Chưa đặt phân công mặc định.">
        {(rows) => <RowList>{rows.map((row) => <li key={row.placeId} className="px-3 py-2 text-sm"><strong>{row.name}</strong>
          <p className="text-muted-foreground">{row.assigneeName ? `${row.assigneeName} phụ trách · ` : ''}{row.coordinatorName} điều phối</p></li>)}</RowList>}
      </QueryListView>
      <PlaceField ws={ws} label="Địa điểm" searchLabel="Tìm địa điểm phân công" value={place} onChange={setPlace} />
      <WorkPersonField ws={ws} label="Người điều phối" value={coordinator} onChange={setCoordinator} />
      <WorkPersonField ws={ws} label="Người phụ trách mặc định" value={person} onChange={setPerson} />
    </DialogForm>
  </FormDialog>
}
