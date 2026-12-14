import { useState } from 'react'

import { ChoiceList } from '@/components/form/ChoiceList'
import { TextField } from '@/components/form/TextField'
import { Button } from '@/components/ui/button'
import { Field, FieldLabel } from '@/components/ui/field'
import { useItemQuickFind } from '@/features/items'
import { PersonPicker, type PersonSummary } from '@/features/people'
import { useDebouncedValue } from '@/hooks/use-debounced-value'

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
      ) : <PersonPicker ws={ws} value={null} onChange={onChange} />}
    </Field>
  )
}

export function WorkItemField({ ws, value, onChange }: { ws: string; value: string | null; onChange: (id: string | null) => void }) {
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
        onChange={(id) => { setLabel(matches.find((item) => item.id === id)?.name ?? id); onChange(id) }} />
    </Field>
  )
}
