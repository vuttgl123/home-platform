import { useState } from 'react'

import { ChoiceList, type Choice } from '@/components/form/ChoiceList'
import { Input } from '@/components/ui/input'
import { useDebouncedValue } from '@/hooks/use-debounced-value'

import { usePlaceSearch } from '../queries'
import type { PlaceSearchResult } from '../types'

/** Một lựa chọn trong `PlacePicker`: lên cấp cao nhất, hoặc một địa điểm cụ thể. */
export type PlaceChoice = { kind: 'top' } | { kind: 'place'; place: PlaceSearchResult }

const TOP: Choice = { id: 'top', label: 'Lên cấp cao nhất' }

/**
 * Chọn một địa điểm bằng cách tìm theo tên. Mỗi kết quả kèm đường dẫn tổ tiên và mã, để phân biệt
 * hai địa điểm cùng tên ở hai nơi. Trong một form nhiều ô thì dùng `PlaceField`.
 *
 * @param exclude các `id` không được chọn (ví dụ chính nó, chỗ đang chứa nó)
 * @param allowTop có thêm lựa chọn "Lên cấp cao nhất"
 */
export function PlacePicker({
  ws,
  exclude = [],
  value,
  onChange,
  allowTop = false,
  label = 'Tìm nơi chuyển tới',
  autoFocus = true,
}: {
  ws: string
  exclude?: (string | null | undefined)[]
  value: PlaceChoice | null
  onChange: (choice: PlaceChoice) => void
  allowTop?: boolean
  label?: string
  autoFocus?: boolean
}) {
  const [term, setTerm] = useState('')
  const settled = useDebouncedValue(term.trim(), 300)
  const searchFor = term.trim() === '' ? '' : settled
  const results = usePlaceSearch(ws, searchFor)
  const candidates = results.items.filter((item) => !exclude.includes(item.id))
  const choices = candidates.map((candidate) => ({
    id: candidate.id,
    label: candidate.name,
    note: [candidate.ancestors.map((ancestor) => ancestor.name).join(' › '), candidate.code].filter(Boolean).join(' · '),
  }))

  return (
    <div className="flex flex-col gap-2">
      <Input
        type="search"
        aria-label={label}
        placeholder={`${label} theo tên…`}
        value={term}
        onChange={(event) => setTerm(event.target.value)}
        autoFocus={autoFocus}
      />
      <ChoiceList
        label="Kết quả"
        choices={allowTop ? [TOP, ...choices] : choices}
        value={value?.kind === 'place' ? value.place.id : (value?.kind ?? null)}
        onChange={(id) => {
          const place = candidates.find((candidate) => candidate.id === id)
          onChange(place ? { kind: 'place', place } : { kind: 'top' })
        }}
      />
      {searchFor !== '' && results.isLoaded && candidates.length === 0 && (
        <p className="px-3 text-sm text-muted-foreground">Không có nơi nào có tên bắt đầu bằng “{searchFor}”.</p>
      )}
    </div>
  )
}
