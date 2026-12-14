import { Link, useSearchParams } from 'react-router'

import { registry, unwrap, useCursorList, workspaceHeaders, type CursorPage } from '@/api'
import { CursorListView } from '@/components/data/CursorListView'
import { MetadataList } from '@/components/data/MetadataList'
import { RowList } from '@/components/data/RowList'
import { SelectField } from '@/components/form/SelectField'
import { Section } from '@/components/page/Section'
import { CONDITION } from '@/features/inventory'
import { EVENT_LABEL } from '@/features/stays'
import { formatDate, formatDateTime } from '@/lib/format'

const GROUPS = { STAY: 'Cư trú và bàn giao', INVENTORY: 'Kiểm kê', MAINTENANCE: 'Sửa chữa và bảo trì', PREPARATION: 'Chuẩn bị phòng' } as const
type Group = keyof typeof GROUPS
type Entry = { id: string; loggedAt: string; group: Group; kind: string; recordId: string; detailId?: string;
  title: string; note?: string; eventOn?: string }

function describe(entry: Entry) {
  switch (entry.group) {
    case 'STAY': return EVENT_LABEL[entry.kind as keyof typeof EVENT_LABEL] ?? GROUPS.STAY
    case 'INVENTORY': return CONDITION[entry.kind as keyof typeof CONDITION] ?? GROUPS.INVENTORY
    case 'MAINTENANCE': return entry.kind === 'REPAIR' ? 'Sửa chữa' : 'Bảo trì'
    case 'PREPARATION': return entry.kind === 'CLEARED' ? 'Xong điều kiện chuẩn bị' : 'Cần chuẩn bị'
  }
}

function target(ws: string, place: string, entry: Entry) {
  const root = `/w/${ws}`
  switch (entry.group) {
    case 'STAY': return `${root}/stays/${entry.recordId}${entry.detailId ? `#handover-${entry.detailId}` : ''}`
    case 'INVENTORY': return `${root}/inventories/${entry.recordId}?room=${place}#observation-${entry.detailId}`
    case 'MAINTENANCE': return `${root}/items/${entry.recordId}?tab=maintenance#maintenance-${entry.detailId}`
    case 'PREPARATION': return `${root}/work?source=${encodeURIComponent(`PLACE_PREP:${entry.recordId}`)}`
  }
}

export function PlaceTimeline({ ws, placeId }: { ws: string; placeId: string }) {
  const [params, setParams] = useSearchParams()
  const selected = params.get('group')
  const group = selected && Object.hasOwn(GROUPS, selected) ? selected as Group : undefined
  const timeline = useCursorList({ queryKey: ['place-operations-timeline', ws, placeId, group], meta: { refreshAfterWrites: true },
    fetchPage: async (cursor) => {
      const page = await unwrap(registry.GET('/places/{id}/operations-timeline', {
      params: { header: workspaceHeaders(ws), path: { id: placeId }, query: { group, cursor } },
      })) as CursorPage<Entry>
      return { ...page, items: (page.items ?? []).map((entry) => ({ ...entry, id: `${entry.group}-${entry.id}-${entry.kind}` })) }
    } })
  function change(value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set('group', value)
    else next.delete('group')
    setParams(next, { replace: true })
  }
  return <Section title="Nhật ký vận hành" description="Theo thời điểm ghi nhận. Ngày nghiệp vụ hiển thị riêng khi có."
    actions={<SelectField label="Nhóm sự kiện" options={[{ value: '', label: 'Mọi nhóm' },
      ...Object.entries(GROUPS).map(([value, label]) => ({ value, label }))]} value={group ?? ''} onChange={(event) => change(event.target.value)} />}>
    <CursorListView list={timeline} empty="Chưa có sự kiện vận hành trong nhóm này.">{(rows) => <RowList ordered>
      {rows.map((entry) => <li key={`${entry.group}-${entry.id}-${entry.kind}`} className="grid gap-2 px-4 py-4 sm:px-5">
        <p className="supporting-text">{describe(entry)}</p>
        <h3 className="record-title"><Link className="inline-block min-h-7 underline-offset-4 hover:text-primary hover:underline"
          to={target(ws, placeId, entry)}>{entry.title}</Link></h3>
        <MetadataList items={[formatDateTime(entry.loggedAt), entry.eventOn ? `Ngày nghiệp vụ ${formatDate(entry.eventOn)}` : undefined]} />
        {entry.note && <p className="record-note">{entry.note}</p>}
      </li>)}
    </RowList>}</CursorListView>
  </Section>
}
