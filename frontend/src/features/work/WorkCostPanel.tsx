import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'

import { registry, unwrap, workspaceHeaders, refreshAfterWrites, type ApiError, type Present, type RegistrySchemas } from '@/api'
import { ErrorState } from '@/components/feedback/ErrorState'
import { DialogForm } from '@/components/form/DialogForm'
import { FormDialog } from '@/components/form/FormDialog'
import { SelectField } from '@/components/form/SelectField'
import { TextareaField } from '@/components/form/TextareaField'
import { TextField } from '@/components/form/TextField'
import { InfoCard, InfoList } from '@/components/page/InfoCard'
import { Button } from '@/components/ui/button'
import { useMaintenance } from '@/features/maintenance'
import { EvidenceButton } from '@/features/media'
import { todayInBusinessZone } from '@/lib/dates'
import { formatDate } from '@/lib/format'
import { BAD_MONEY, formatMoney, groupDigits, parseMoneyText } from '@/lib/money'

import type { WorkView } from './api'
import { WorkItemField } from './WorkFields'

type Cost = Present<RegistrySchemas['Cost'], 'version'>
type CostInput = RegistrySchemas['CostInput']
const queryKey = (ws: string, id: string) => ['work-items', ws, id, 'cost'] as const
const params = (ws: string, id: string) => ({ path: { id }, header: workspaceHeaders(ws) })
const MODES = [{ value: 'forecast', label: 'Chỉ ghi dự toán' }, { value: 'direct', label: 'Ghi chi thực tế' }, { value: 'maintenance', label: 'Liên kết khoản bảo trì đã ghi' }]

export function WorkCostPanel({ ws, row }: { ws: string; row: WorkView }) {
  const id = row.work.id
  const [editing, setEditing] = useState(false)
  const query = useQuery({ queryKey: queryKey(ws, id), enabled: Boolean(row.placeId), meta: { refreshAfterWrites: true },
    queryFn: async () => await unwrap(registry.GET('/work-items/{id}/cost', { params: params(ws, id) })) as Cost })
  if (!row.placeId) return null
  const data = query.data
  return <InfoCard title="Chi phí xử lý" actions={data && <Button variant="outline" onClick={() => setEditing(true)}>{data.version > 0 ? 'Sửa chi phí' : 'Ghi chi phí'}</Button>}>
    {query.isPending && <p role="status" className="supporting-text">Đang tải chi phí xử lý…</p>}
    {query.error && <ErrorState error={query.error as ApiError} onRetry={() => void query.refetch()} />}
    {data && <InfoList rows={[
      { label: 'Dự toán', value: data.estimate == null ? null : formatMoney(data.estimate) },
      { label: 'Chi thực tế', value: data.actual == null ? null : formatMoney(data.actual) },
      { label: 'Ngày chi', value: data.spentOn && formatDate(data.spentOn) },
      ...(data.maintenanceId ? [{ label: 'Khoản bảo trì', value: data.maintenanceItemId
        ? <Link className="font-medium text-primary hover:underline" to={`/w/${ws}/items/${data.maintenanceItemId}?tab=maintenance#maintenance-${data.maintenanceId}`}>{data.maintenanceTitle}</Link>
        : 'Khoản bảo trì đã gỡ' }] : []),
      ...(data.reference ? [{ label: 'Chứng từ hoặc ghi chú', value: data.reference }] : []),
    ]} />}
    {data && data.version > 0 && <div><EvidenceButton ws={ws} owner={{ type: 'WORK_COST', id }} title={row.work.title ?? 'Chi phí xử lý'} label="Ảnh chứng từ" /></div>}
    {editing && data && <FormDialog open title="Chi phí xử lý" description={row.work.title ?? undefined} onOpenChange={(open) => !open && setEditing(false)}>
      <WorkCostForm ws={ws} row={row} cost={data} onClose={() => setEditing(false)} onReload={() => void query.refetch()} />
    </FormDialog>}
  </InfoCard>
}

function WorkCostForm({ ws, row, cost, onClose, onReload }: { ws: string; row: WorkView; cost: Cost; onClose: () => void; onReload: () => void }) {
  const client = useQueryClient()
  const [mode, setMode] = useState(cost.maintenanceId ? 'maintenance' : cost.actual != null ? 'direct' : 'forecast')
  const [itemId, setItemId] = useState(cost.maintenanceItemId ?? (row.work.subjectType === 'ITEM' ? row.work.subjectId : null))
  const [maintenanceId, setMaintenanceId] = useState(cost.maintenanceId ?? '')
  const [message, setMessage] = useState('')
  const save = useMutation({ mutationFn: async (body: CostInput) => await unwrap(registry.PUT('/work-items/{id}/cost', {
    params: params(ws, row.work.id), body,
  })) as Cost, onSuccess: (next) => {
    client.setQueryData(queryKey(ws, row.work.id), next)
    refreshAfterWrites(client)
    onClose()
  } })
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const text = (key: string) => String(form.get(key) ?? '').trim()
    const estimate = parseMoneyText(text('estimate'))
    const actual = mode === 'direct' ? parseMoneyText(text('actual')) : null
    if (estimate === undefined || actual === undefined) { setMessage(BAD_MONEY); return }
    if (mode === 'direct' && (actual === null || !text('spentOn'))) { setMessage('Nhập số tiền và ngày chi.'); return }
    if (mode === 'maintenance' && !maintenanceId) { setMessage('Chọn khoản bảo trì đã ghi.'); return }
    setMessage('')
    save.mutate({ version: cost.version, estimate: estimate ?? undefined, actual: actual ?? undefined,
      spentOn: mode === 'direct' ? text('spentOn') : undefined,
      maintenanceId: mode === 'maintenance' ? maintenanceId : undefined, reference: text('reference') || undefined })
  }
  const error = save.error as ApiError | null
  return <DialogForm submitLabel="Lưu chi phí" onCancel={onClose} onSubmit={submit} pending={save.isPending}
    errors={[message, error?.isVersionConflict ? '' : error?.detail ?? ''].filter(Boolean)}
    conflict={error?.isVersionConflict ? { isReloading: false, onReload: () => { onReload(); save.reset() } } : null}>
    <TextField name="estimate" label="Dự toán" inputMode="numeric" description="Số tiền dự kiến, đơn vị đồng." defaultValue={cost.estimate == null ? '' : groupDigits(cost.estimate)} />
    <SelectField label="Cách ghi chi thực tế" options={MODES} value={mode} onChange={(event) => setMode(event.target.value)} />
    {mode === 'direct' && <div className="grid gap-3 sm:grid-cols-2">
      <TextField name="actual" label="Số tiền đã chi" inputMode="numeric" required defaultValue={cost.maintenanceId || cost.actual == null ? '' : groupDigits(cost.actual)} />
      <TextField name="spentOn" label="Ngày chi" type="date" max={todayInBusinessZone()} required defaultValue={cost.spentOn ?? todayInBusinessZone()} />
    </div>}
    {mode === 'maintenance' && <>
      <WorkItemField ws={ws} value={itemId ?? null} onChange={(id) => { setItemId(id); setMaintenanceId('') }} />
      {itemId && <MaintenancePicker ws={ws} itemId={itemId} value={maintenanceId} onChange={setMaintenanceId}
        saved={maintenanceId === cost.maintenanceId ? cost.maintenanceTitle ?? 'Khoản đã liên kết' : undefined} />}
    </>}
    <TextareaField name="reference" label="Số chứng từ hoặc ghi chú" rows={3} maxLength={500} defaultValue={cost.reference ?? ''} />
  </DialogForm>
}

function MaintenancePicker({ ws, itemId, value, onChange, saved }: { ws: string; itemId: string; value: string; onChange: (value: string) => void; saved?: string }) {
  const list = useMaintenance(ws, itemId)
  const options = list.items.filter((entry) => entry.cost != null).map((entry) => ({ value: entry.id,
    label: `${formatDate(entry.doneOn)} · ${entry.work} · ${formatMoney(entry.cost!)}` }))
  if (value && saved && !options.some((option) => option.value === value)) options.unshift({ value, label: saved })
  return <>
    <SelectField label="Khoản bảo trì" options={[{ value: '', label: list.isLoading ? 'Đang tải…' : 'Chọn khoản đã ghi chi phí' }, ...options]}
      description="Khoản này được tính một lần trong tổng chi." value={value} onChange={(event) => onChange(event.target.value)} />
    {list.hasMore && <Button type="button" variant="outline" onClick={list.loadMore} disabled={list.isLoadingMore}>Tải thêm khoản bảo trì</Button>}
  </>
}
