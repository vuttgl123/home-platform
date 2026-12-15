import { BookmarkIcon, CalendarDaysIcon, ChevronDownIcon } from 'lucide-react'
import { useState, useSyncExternalStore } from 'react'
import { useSearchParams } from 'react-router'

import { useSession } from '@/app/session/useSession'
import { ButtonLink } from '@/components/common/ButtonLink'
import { TextField } from '@/components/form/TextField'
import { DialogForm } from '@/components/form/DialogForm'
import { FormDialog } from '@/components/form/FormDialog'
import { Section } from '@/components/page/Section'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { todayInBusinessZone } from '@/lib/dates'
import { isId } from '@/lib/ids'

type SavedView = { name: string; query: string }
const UPDATED = 'home-platform-handover-views'
const PRESETS = [{ name: 'Bàn giao hôm nay', query: 'days=1' }, { name: 'Phòng còn vướng', query: 'prep=1' }]

function viewQuery(params: URLSearchParams) {
  const next = new URLSearchParams()
  const date = params.get('from')
  if (date && /^\d{4}-\d{2}-\d{2}$/.test(date) && date !== todayInBusinessZone()) next.set('from', date)
  const days = params.get('days')
  if (days === '1' || days === '7' || days === '14') next.set('days', days)
  const place = params.get('place')
  if (isId(place)) next.set('place', place)
  const kind = params.get('kind')
  if (kind === 'ARRIVAL' || kind === 'RETURN' || kind === 'TRANSFER') next.set('kind', kind)
  if (params.get('prep') === '1') next.set('prep', '1')
  if (params.get('suspension') === '1') next.set('suspension', '1')
  if (params.get('overdue') === '1') next.set('overdue', '1')
  if (params.get('capacity') === '1') next.set('capacity', '1')
  return next.toString()
}

function subscribe(listener: () => void) {
  window.addEventListener('storage', listener)
  window.addEventListener(UPDATED, listener)
  return () => {
    window.removeEventListener('storage', listener)
    window.removeEventListener(UPDATED, listener)
  }
}

function useHandoverViews(ws: string) {
  const { userId } = useSession()
  const key = `hp.handover-views.v1.${userId}.${ws}`
  const raw = useSyncExternalStore(subscribe, () => {
    try { return userId ? localStorage.getItem(key) : null } catch { return null }
  }, () => null)
  let views: SavedView[] = []
  try {
    const value: unknown = JSON.parse(raw ?? '[]')
    if (Array.isArray(value)) views = value.filter((view): view is SavedView => typeof view?.name === 'string' && typeof view?.query === 'string').slice(0, 12)
  } catch { /* Khôi phục từ danh sách mặc định khi dữ liệu trình duyệt không đọc được. */ }
  function save(next: SavedView[]) {
    if (!userId) return false
    try {
      localStorage.setItem(key, JSON.stringify(next))
      window.dispatchEvent(new Event(UPDATED))
      return true
    } catch { return false }
  }
  return { views, save }
}

function linkFor(ws: string, view: SavedView) {
  const query = viewQuery(new URLSearchParams(view.query))
  return `/w/${ws}/stays/calendar${query ? `?${query}` : ''}`
}

export function HandoverShortcuts({ ws }: { ws: string }) {
  const { views } = useHandoverViews(ws)
  return <Section title="Lối tắt lịch bàn giao">
    <ul className="flex flex-wrap gap-2">{[...PRESETS, ...views].map((view) => <li key={view.name} className="min-w-0 max-w-full">
      <ButtonLink to={linkFor(ws, view)} variant="outline" className="h-auto min-h-9 whitespace-normal text-start">
        <CalendarDaysIcon aria-hidden /> <span className="min-w-0 wrap-anywhere">{view.name}</span>
      </ButtonLink>
    </li>)}</ul>
  </Section>
}

export function HandoverViewMenu({ ws }: { ws: string }) {
  const { views, save } = useHandoverViews(ws)
  const [params, setParams] = useSearchParams()
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState('')
  const [message, setMessage] = useState('')
  const current = viewQuery(params)
  const matching = views.find((view) => view.query === current)
  return <>
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline" />}><BookmarkIcon aria-hidden /> Chế độ xem <ChevronDownIcon aria-hidden /></DropdownMenuTrigger>
      <DropdownMenuContent align="end" aria-label="Chế độ xem lịch bàn giao" className="min-w-52">
        <DropdownMenuGroup>{[...PRESETS, ...views].map((view) => <DropdownMenuItem key={view.name}
          onClick={() => { setMessage(''); setParams(viewQuery(new URLSearchParams(view.query)), { replace: true }) }}>
          <span className="min-w-0 wrap-anywhere">{view.name}</span>
        </DropdownMenuItem>)}</DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem onClick={() => { setName(matching?.name ?? ''); setMessage(''); setEditing(true) }}>Lưu bộ lọc hiện tại</DropdownMenuItem>
          {matching && <DropdownMenuItem onClick={() => setMessage(save(views.filter((view) => view !== matching)) ? 'Đã bỏ chế độ xem đã lưu.' : 'Trình duyệt không lưu được thay đổi.')}>
            Bỏ chế độ xem đã lưu
          </DropdownMenuItem>}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
    {!editing && message && <p role="status" className="text-sm text-muted-foreground">{message}</p>}
    {editing && <FormDialog open title="Lưu bộ lọc lịch bàn giao" onOpenChange={(open) => { if (!open) { setEditing(false); setMessage('') } }}>
      <DialogForm submitLabel="Lưu chế độ xem" onCancel={() => { setEditing(false); setMessage('') }} errors={message ? [message] : []} onSubmit={(event) => {
        event.preventDefault()
        const next = name.trim()
        if (!next) { setMessage('Nhập tên chế độ xem.'); return }
        const duplicate = (view: SavedView) => view.name.toLocaleLowerCase('vi') === next.toLocaleLowerCase('vi')
        if (PRESETS.some(duplicate) || views.some((view) => view !== matching && duplicate(view))) { setMessage('Tên này đã được dùng.'); return }
        if (!matching && views.length >= 12) { setMessage('Đã lưu 12 chế độ xem. Bỏ một chế độ xem trước khi lưu thêm.'); return }
        if (!save([...views.filter((view) => view !== matching), { name: next, query: current }])) { setMessage('Trình duyệt không lưu được thay đổi.'); return }
        setEditing(false)
        setMessage('Đã lưu trên trình duyệt này.')
      }}><TextField label="Tên chế độ xem" value={name} onChange={(event) => setName(event.target.value)} maxLength={70} required /></DialogForm>
    </FormDialog>}
  </>
}
