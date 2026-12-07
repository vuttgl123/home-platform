import { ChoiceList } from '@/components/form/ChoiceList'
import { Field, FieldLabel } from '@/components/ui/field'
import { PersonPicker } from '@/features/people'

import type { OwnerChoice } from './ownerChoice'

const CHOICES = [
  { id: 'place', label: 'Của địa điểm này' },
  { id: 'person', label: 'Của một người' },
]

/** Ô "Của ai": của địa điểm (mặc định) hoặc của một người, tìm theo tên. */
export function OwnerField({ ws, value, onChange }: { ws: string; value: OwnerChoice; onChange: (choice: OwnerChoice) => void }) {
  return (
    <Field>
      <FieldLabel>Của ai</FieldLabel>
      <ChoiceList
        inline
        label="Của ai"
        choices={CHOICES}
        value={value.kind}
        onChange={(kind) => onChange(kind === 'person' ? { kind: 'person', person: null } : { kind: 'place' })}
      />
      {value.kind === 'person' && (
        <PersonPicker ws={ws} value={value.person} onChange={(person) => onChange({ kind: 'person', person })} />
      )}
    </Field>
  )
}
