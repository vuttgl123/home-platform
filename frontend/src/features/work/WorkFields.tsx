import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'

import { CursorListView } from '@/components/data/CursorListView'
import { ChoiceList } from '@/components/form/ChoiceList'
import { SelectField } from '@/components/form/SelectField'
import { TextField } from '@/components/form/TextField'
import { Button } from '@/components/ui/button'
import { Field, FieldLabel } from '@/components/ui/field'
import { useItemQuickFind } from '@/features/items'
import { PersonPicker, useOccupanciesOfPerson, type PersonSummary } from '@/features/people'
import { PlacePicker, usePlace } from '@/features/places'
import { usePlacePrep } from '@/features/stays'
import { useDebouncedValue } from '@/hooks/use-debounced-value'
import { formatDate } from '@/lib/format'

import { listWork, type WorkView } from './api'
import { workTitle } from './presentation'

export function WorkPersonField({ ws, label, value, onChange }: {
  ws: string; label: string; value: PersonSummary | null; onChange: (person: PersonSummary | null) => void
}) {
  return (
    <Field>
      <FieldLabel>{label}</FieldLabel>
      {value ? (
        <div className="flex items-center justify-between gap-3 rounded-md border px-3 py-2">
          <span>{value.fullName}</span>
          <Button type="button" variant="ghost" size="sm" onClick={() => onChange(null)}>Đổi</Button>
        </div>
      ) : <PersonPicker ws={ws} value={null} searchLabel={`Tìm ${label.toLocaleLowerCase('vi')}`} onChange={onChange} />}
    </Field>
  )
}

export function WorkItemField({ ws, value, onChange }: { ws: string; value: string | null; onChange: (id: string | null, name?: string) => void }) {
  const [label, setLabel] = useState('')
  const [term, setTerm] = useState('')
  const q = useDebouncedValue(term.trim(), 250)
  const results = useItemQuickFind(ws, q)
  const matches = [...new Map([...(results.data?.byCode ?? []), ...(results.data?.byName ?? [])].map((item) => [item.id, item])).values()]
  if (value) return (
    <div className="flex items-center justify-between gap-3 rounded-md border px-3 py-2">
      <span>{label}</span>
      <Button type="button" variant="ghost" size="sm" onClick={() => onChange(null)}>Đổi</Button>
    </div>
  )
  return (
    <Field>
      <TextField label="Tìm món đồ" type="search" value={term} onChange={(event) => setTerm(event.target.value)} />
      <ChoiceList label="Đồ đạc" value={null} choices={matches.map((item) => ({ id: item.id, label: item.name, note: item.code ?? undefined }))}
        onChange={(id) => {
          const name = matches.find((item) => item.id === id)?.name
          setLabel(name ?? id)
          onChange(id, name)
        }} />
    </Field>
  )
}

export function WorkPlaceFilter({ ws, id, onChange }: { ws: string; id?: string; onChange: (id: string | null) => void }) {
  const place = usePlace(ws, id)
  return <Field>
    <FieldLabel>Địa điểm</FieldLabel>
    {id ? <div className="flex items-center gap-2 rounded-md border px-3 py-1.5 text-sm">
      <span>{place.data?.name ?? (place.isError ? 'Không tải được địa điểm' : 'Đang tải địa điểm…')}</span>
      <Button type="button" variant="ghost" size="sm" onClick={() => onChange(null)}>Bỏ chọn địa điểm</Button>
    </div> : <PlacePicker ws={ws} autoFocus={false} value={null} label="Tìm địa điểm" onChange={(choice) => {
      if (choice.kind === 'place') onChange(choice.place.id)
    }} />}
  </Field>
}

export function WorkPrepField({ ws, placeId, value, onChange }: { ws: string; placeId: string; value: string; onChange: (id: string) => void }) {
  const preps = usePlacePrep(ws, placeId)
  return <SelectField label="Điều kiện bàn giao" value={value} onChange={(event) => onChange(event.target.value)}
    description={preps.isPending ? 'Đang tải các điều kiện đang mở…' : preps.isError ? 'Chưa tải được các điều kiện đang mở.' : undefined}
    options={[{ value: '', label: 'Ghi điều kiện mới' }, ...(preps.data ?? []).map((prep) => ({ value: prep.id, label: prep.reason }))]} />
}

export function WorkStayField({ ws, id, onChange }: { ws: string; id: string | null; onChange: (id: string | null) => void }) {
  const [person, setPerson] = useState<PersonSummary | null>(null)
  return <>
    <WorkPersonField ws={ws} label="Người trong lượt ở" value={person} onChange={(choice) => { setPerson(choice); onChange(null) }} />
    {person && <StayOptions ws={ws} personId={person.id} id={id} onChange={onChange} />}
  </>
}

function StayOptions({ ws, personId, id, onChange }: { ws: string; personId: string; id: string | null; onChange: (id: string) => void }) {
  const list = useOccupanciesOfPerson(ws, personId)
  return <CursorListView list={list} empty={<p className="text-sm text-muted-foreground">Người này chưa có lượt ở.</p>}>
    {(rows) => <ChoiceList label="Lượt ở" value={id} onChange={onChange} choices={rows.map((stay) => ({
      id: stay.id, label: stay.placeName, note: `${formatDate(stay.startDate)}${stay.endDate ? ` – ${formatDate(stay.endDate)}` : ''}`,
    }))} />}
  </CursorListView>
}

export function WorkLookup({ ws, value, onChange }: { ws: string; value: WorkView | null; onChange: (work: WorkView | null) => void }) {
  const [term, setTerm] = useState('')
  const q = useDebouncedValue(term.trim(), 250)
  const matches = useQuery({
    queryKey: ['work-item-lookup', ws, q],
    queryFn: () => listWork(ws, { q }),
    enabled: q.length >= 2 && !value,
  })
  return <Field>
    {value ? <div className="flex items-start justify-between gap-2 rounded-md border px-3 py-2">
      <div className="min-w-0 space-y-1 text-sm">
        <p className="font-medium">{workTitle(value)}</p>
        <p className="text-muted-foreground">{[value.placeName, value.assigneeName].filter(Boolean).join(' · ')}</p>
        <p className="break-words">{value.evidenceNote ?? value.work.expectedResult}</p>
      </div>
      <Button type="button" variant="ghost" size="sm" onClick={() => onChange(null)}>Bỏ chọn việc</Button>
    </div> : <>
      <TextField label="Tìm việc đang mở" type="search" value={term} onChange={(event) => setTerm(event.target.value)} />
      {q.length >= 2 && <div role="status" className="text-sm text-muted-foreground">
        {matches.isPending ? 'Đang tìm…' : matches.isError ? 'Không tải được các việc đang mở.' : matches.data?.items.length === 0 ? 'Không có việc phù hợp.' : null}
      </div>}
      <ChoiceList label="Việc đang mở" value={null} choices={(matches.data?.items ?? []).map((row) => ({
        id: row.work.id, label: workTitle(row), note: [row.placeName, row.assigneeName, formatDate(row.work.dueOn)].filter(Boolean).join(' · '),
      }))} onChange={(id) => onChange(matches.data?.items.find((row) => row.work.id === id) ?? null)} />
    </>}
  </Field>
}
