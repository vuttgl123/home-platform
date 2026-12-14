import { PlusIcon } from 'lucide-react'
import { useState } from 'react'

import { ChoiceList } from '@/components/form/ChoiceList'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useDebouncedValue } from '@/hooks/use-debounced-value'

import { usePeopleSearch } from '../queries'
import type { PersonSummary } from '../types'

/**
 * Chọn một người bằng cách tìm theo tên; không có thì tạo người mới với đúng tên đang gõ.
 * @param onCreateNew người dùng chọn tạo người mới với tên này; không truyền thì không có lựa chọn đó
 */
export function PersonPicker({
  ws,
  value,
  onChange,
  onCreateNew,
  searchLabel = 'Tìm người',
}: {
  ws: string
  value: PersonSummary | null
  onChange: (person: PersonSummary) => void
  onCreateNew?: (name: string) => void
  searchLabel?: string
}) {
  const [term, setTerm] = useState('')
  const typed = term.trim()
  const settled = useDebouncedValue(typed, 300)
  const searchFor = typed === '' ? '' : settled
  const results = usePeopleSearch(ws, 'name', searchFor)

  return (
    <div className="flex flex-col gap-2">
      <Input
        type="search"
        aria-label={searchLabel}
        placeholder="Tìm người theo tên…"
        value={term}
        onChange={(event) => setTerm(event.target.value)}
        autoFocus
      />
      <ChoiceList
        label="Người"
        choices={results.items.map((person) => ({
          id: person.id,
          label: person.fullName,
          note: [person.phone, [person.idType, person.idNumber].filter(Boolean).join(' ')].filter(Boolean).join(' · '),
        }))}
        value={value?.id ?? null}
        onChange={(id) => {
          const person = results.items.find((candidate) => candidate.id === id)
          if (person) onChange(person)
        }}
      />
      {onCreateNew && searchFor !== '' && results.isLoaded && (
        <Button type="button" variant="ghost" size="sm" className="justify-start" onClick={() => onCreateNew(typed)}>
          <PlusIcon aria-hidden="true" />
          Thêm người mới “{typed}”
        </Button>
      )}
    </div>
  )
}
