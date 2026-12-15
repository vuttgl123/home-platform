import type { ReactNode } from 'react'

import { Button } from '@/components/ui/button'
import { PersonPicker } from '@/features/people'
import { PlacePicker } from '@/features/places'

type Selection = { id: string; name: string }

function SelectionField({ label, value, onClear, children }: { label: string; value: Selection | null; onClear: () => void; children: ReactNode }) {
  return <fieldset className="grid gap-2">
    <legend className="mb-2 text-sm font-medium">{label}</legend>
    {value ? <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border px-3 py-1 text-sm">
      <span>{value.name}</span><Button type="button" variant="ghost" size="sm" onClick={onClear} aria-label={`Đổi ${label.toLowerCase()}`}>Đổi</Button>
    </div> : children}
  </fieldset>
}

export function PersonField({ ws, label, value, onChange }: { ws: string; label: string; value: Selection | null; onChange: (person: Selection | null) => void }) {
  return <SelectionField label={label} value={value} onClear={() => onChange(null)}>
    <PersonPicker ws={ws} value={null} searchLabel={`Tìm ${label.toLowerCase()}`} onChange={(person) => onChange({ id: person.id, name: person.fullName })} />
  </SelectionField>
}

export function RoomField({ ws, label = 'Phòng', value, onChange }: { ws: string; label?: string; value: Selection | null; onChange: (room: Selection | null) => void }) {
  return <SelectionField label={label} value={value} onClear={() => onChange(null)}>
    <PlacePicker ws={ws} label={`Tìm ${label.toLowerCase()}`} autoFocus={false} value={null} onChange={(choice) => {
      if (choice.kind === 'place') onChange({ id: choice.place.id, name: choice.place.name })
    }} />
  </SelectionField>
}
