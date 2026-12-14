import { useMutation } from '@tanstack/react-query'
import { CameraIcon, PrinterIcon } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'

import { useCursorList, type ApiError } from '@/api'
import { ButtonLink } from '@/components/common/ButtonLink'
import { CursorListView } from '@/components/data/CursorListView'
import { CheckField } from '@/components/form/CheckField'
import { SelectField } from '@/components/form/SelectField'
import { TextField } from '@/components/form/TextField'
import { PageHeader } from '@/components/page/PageHeader'
import { Stack } from '@/components/page/Stack'
import { Button } from '@/components/ui/button'
import { FieldError } from '@/components/ui/field'
import { useItemCategories } from '@/features/catalog'
import { PlaceField, type PlaceSearchResult } from '@/features/places'

import { identifyLabel, listLabels, type Label, type LabelKind } from './api'
import { qrHref, readLabel } from './qr'
import './labels.css'

const kinds = [{ value: 'PLACE', label: 'Địa điểm' }, { value: 'ITEM', label: 'Đồ đạc' }]

function Camera({ onScan }: { onScan: (value: string) => void }) {
  const video = useRef<HTMLVideoElement>(null)
  const callback = useRef(onScan)
  useEffect(() => { callback.current = onScan }, [onScan])
  const [error, setError] = useState('')
  useEffect(() => {
    let active = true
    let stop: (() => void) | undefined
    void import('qr-scanner').then(async ({ default: QrScanner }) => {
      const element = video.current
      if (!active || !element) return
      const scanner = new QrScanner(element, ({ data }) => {
        if (!active) return
        active = false
        scanner.stop()
        callback.current(data)
      }, { preferredCamera: 'environment', maxScansPerSecond: 8, returnDetailedScanResult: true })
      stop = () => scanner.destroy()
      await scanner.start()
    }).catch(() => { if (active) setError('Không mở được camera. Kiểm tra quyền camera hoặc nhập mã bên dưới.') })
    return () => { active = false; stop?.() }
  }, [])
  return <div className="space-y-2">
    <video ref={video} muted playsInline aria-label="Khung quét mã QR" className="max-h-56 w-full rounded-lg bg-muted object-cover" />
    {error && <FieldError>{error}</FieldError>}
  </div>
}

export function LabelLookup({ ws, kind, value, onChange, initialCode = '', startCamera = false, onBusy, onCodeChange, offlineMatch }: {
  ws: string; kind: LabelKind; value?: Label | null; onChange: (label: Label | null, scanned: boolean) => void; initialCode?: string
  startCamera?: boolean; onBusy?: (busy: boolean) => void; onCodeChange?: (code: string) => void; offlineMatch?: (code: string) => Label | undefined
}) {
  const [text, setText] = useState(initialCode)
  const [camera, setCamera] = useState(startCamera)
  const lookup = useMutation({ networkMode: 'always', mutationFn: async ({ code, scanned }: { code: string; scanned: boolean }) => {
    const label = readLabel(code, ws, kind)
    if (label.kind !== kind) throw new Error(kind === 'PLACE' ? 'Hãy quét tem địa điểm.' : 'Hãy quét tem món đồ.')
    if (!navigator.onLine && offlineMatch) {
      const found = offlineMatch(label.code)
      if (!found) throw new Error('Mã này không có trong danh sách dự kiến đã tải. Bạn có thể ghi quan sát chưa xác minh.')
      return { found, scanned }
    }
    return { found: await identifyLabel(ws, label.kind, label.code), scanned }
  }, onSuccess: ({ found, scanned }) => onChange(found, scanned), onSettled: () => onBusy?.(false) })
  function search(code: string, scanned: boolean) {
    if (!code.trim() || lookup.isPending) return
    setCamera(false)
    setText(code)
    onCodeChange?.(code)
    onChange(null, false)
    onBusy?.(true)
    lookup.mutate({ code, scanned })
  }
  const error = (lookup.error as ApiError | null)?.detail || lookup.error?.message
  return <div className="space-y-2">
    {camera && <Camera onScan={(code) => search(code, true)} />}
    <TextField label={kind === 'PLACE' ? 'Mã địa điểm hoặc tem QR' : 'Mã món đồ hoặc tem QR'} value={text} disabled={lookup.isPending}
      onChange={(event) => { setText(event.target.value); onCodeChange?.(event.target.value); lookup.reset(); if (value) onChange(null, false) }}
      onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); search(text, false) } }} />
    <div className="flex flex-wrap gap-2">
      <Button type="button" variant="outline" onClick={() => search(text, false)} disabled={!text.trim() || lookup.isPending}>Tra mã</Button>
      <Button type="button" variant="outline" onClick={() => setCamera(!camera)}><CameraIcon aria-hidden /> {camera ? 'Tắt camera' : 'Quét QR'}</Button>
    </div>
    {value && <p className="rounded-md bg-muted p-2 text-sm"><strong>{value.name}</strong> · {value.code}{value.placeName && ` · ${value.placeName}`}</p>}
    {error && <FieldError>{error}</FieldError>}
  </div>
}

export function ScanPage() {
  const { workspaceId: ws = '' } = useParams()
  const [params] = useSearchParams()
  const initialKind = params.get('kind') === 'ITEM' ? 'ITEM' : 'PLACE'
  const code = params.get('code') ?? ''
  const [kind, setKind] = useState<LabelKind>(initialKind)
  const [selected, setSelected] = useState<Label | null>(null)
  const [lookupError, setLookupError] = useState('')
  useEffect(() => {
    if (!code) return
    let active = true
    void identifyLabel(ws, initialKind, code).then((label) => { if (active) setSelected(label) }, () => {
      if (active) setLookupError('Tem không còn hiệu lực. Đối chiếu mã hoặc tra cứu thủ công.')
    })
    return () => { active = false }
  }, [ws, initialKind, code])
  return <Stack>
    <PageHeader title="Tra tem QR" actions={<ButtonLink to={`/w/${ws}/inventories`} variant="outline">Kiểm kê</ButtonLink>} />
    <div className="max-w-lg space-y-4">
      <SelectField label="Loại tem" options={kinds} value={kind} onChange={(event) => { setKind(event.target.value as LabelKind); setSelected(null); setLookupError('') }} />
      <LabelLookup key={kind} ws={ws} kind={kind} initialCode={code} value={selected} onChange={(label) => { setSelected(label); setLookupError('') }} />
      {lookupError && <FieldError>{lookupError}</FieldError>}
      {selected && <ButtonLink to={`/w/${ws}/${selected.kind === 'ITEM' ? 'items' : 'places'}/${selected.id}`}>Mở hồ sơ {selected.name}</ButtonLink>}
    </div>
  </Stack>
}

export function LabelsPage() {
  const { workspaceId: ws = '' } = useParams()
  const [kind, setKind] = useState<LabelKind>('PLACE')
  const [place, setPlace] = useState<PlaceSearchResult | null>(null)
  const [category, setCategory] = useState('')
  const [paper, setPaper] = useState('a4')
  const [selected, setSelected] = useState<Map<string, Label>>(new Map())
  const [encoded, setEncoded] = useState<{ label: Label; src: string }[]>([])
  const [error, setError] = useState('')
  const categories = useItemCategories(ws)
  const list = useCursorList({ queryKey: ['inventory-labels', ws, kind, place?.id, category], fetchPage: (cursor) => listLabels(ws, kind, place?.id, kind === 'ITEM' ? category || undefined : undefined, cursor) })
  function choose(rows: Label[], checked: boolean) {
    setEncoded([])
    setSelected((old) => {
      const next = new Map(old)
      for (const label of rows) {
        const key = `${label.kind}:${label.id}`
        if (checked) next.set(key, label)
        else next.delete(key)
      }
      return next
    })
  }
  async function prepare() {
    setError('')
    try {
      const { toDataURL } = await import('qrcode')
      setEncoded(await Promise.all([...selected.values()].map(async (label) => ({ label, src: await toDataURL(qrHref(ws, label), { errorCorrectionLevel: 'M', margin: 2, width: 320 }) }))))
    } catch { setError('Không tạo được mã QR. Thử tạo lại tem.') }
  }
  return <Stack>
    <PageHeader title="In tem QR" actions={<ButtonLink to={`/w/${ws}/inventories`} variant="outline">Kiểm kê</ButtonLink>} />
    <div className="grid items-end gap-4 sm:grid-cols-3">
      <SelectField label="Loại tem" value={kind} options={kinds} onChange={(event) => setKind(event.target.value as LabelKind)} />
      <PlaceField ws={ws} label="Địa điểm hoặc tầng" searchLabel="Tìm nơi cần in tem" value={place} onChange={setPlace} />
      {kind === 'ITEM' && <SelectField label="Nhóm đồ" value={category} options={[{ value: '', label: 'Mọi nhóm' }, ...(categories.data ?? []).map((row) => ({ value: row.id, label: row.name }))]} onChange={(event) => setCategory(event.target.value)} />}
    </div>
    <CursorListView list={list} empty="Không có hồ sơ có mã trong phạm vi này.">
      {(rows) => <div className="space-y-2">
        <Button type="button" variant="outline" size="sm" onClick={() => choose(rows, true)}>Chọn tất cả kết quả đã tải</Button>
        <ul className="grid gap-2 sm:grid-cols-2">{rows.map((label) => <li key={label.id}>
          <div className="rounded-lg border bg-card px-3 py-2">
            <CheckField label={[label.name, label.code, label.placeName].filter(Boolean).join(' · ')}
              checked={selected.has(`${label.kind}:${label.id}`)} onChange={(checked) => choose([label], checked)} />
          </div></li>)}</ul>
      </div>}
    </CursorListView>
    <div className="flex flex-wrap items-end gap-2">
      <SelectField label="Khổ giấy" value={paper} options={[{ value: 'a4', label: 'A4' }, { value: 'roll', label: 'Cuộn 62 mm' }]} onChange={(event) => setPaper(event.target.value)} />
      <Button type="button" variant="outline" onClick={() => void prepare()} disabled={selected.size === 0}>Tạo bản in ({selected.size} tem)</Button>
      {encoded.length > 0 && <Button type="button" onClick={() => window.print()}><PrinterIcon aria-hidden /> In tem</Button>}
      {selected.size > 0 && <Button type="button" variant="ghost" onClick={() => { setSelected(new Map()); setEncoded([]) }}>Bỏ toàn bộ</Button>}
    </div>
    {error && <FieldError>{error}</FieldError>}
    {encoded.length > 0 && <div className="inventory-label-sheet" data-paper={paper} aria-label="Bản in tem QR">
      {encoded.map(({ label, src }) => <div key={`${label.kind}:${label.id}`} className="inventory-qr-label">
        <img src={src} alt={`QR ${label.code}`} width="108" height="108" />
        <div><strong>{label.code}</strong><div>{label.name}</div></div>
      </div>)}
    </div>}
    <Link className="text-sm text-primary hover:underline" to={`/w/${ws}/inventories/scan`}>Tra tem bằng camera</Link>
  </Stack>
}
