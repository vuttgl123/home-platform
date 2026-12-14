import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'

import { refreshAfterWrites, type ApiError } from '@/api'
import { RowList } from '@/components/data/RowList'
import { ToneBadge } from '@/components/data/ToneBadge'
import { ErrorState } from '@/components/feedback/ErrorState'
import { ListSkeleton } from '@/components/feedback/ListSkeleton'
import { DialogForm } from '@/components/form/DialogForm'
import { FormDialog } from '@/components/form/FormDialog'
import { SelectField } from '@/components/form/SelectField'
import { TextareaField } from '@/components/form/TextareaField'
import { Section } from '@/components/page/Section'
import { Button } from '@/components/ui/button'
import { usePlaceTypes } from '@/features/catalog'
import { useOperationAnchor } from '@/lib/operation-navigation'

import { openChecklistIssue, roomChecklistKey, saveRoomChecklist, saveStayChecklist, stayChecklistKey, useRoomChecklistTemplate,
  useStayChecklist, type ChecklistAnswer, type ChecklistOutcome, type RoomChecklistTemplate, type StayChecklist } from '../checklist-api'
import type { Stay } from '../types'

const OUTCOME = { TODO: 'Chưa kiểm', PASS: 'Đạt', FAIL: 'Không đạt' } satisfies Record<ChecklistOutcome, string>
const OPTIONS = Object.entries(OUTCOME).map(([value, label]) => ({ value, label }))

export function RoomChecklistTemplateButton({ ws, typeId }: { ws: string; typeId: string }) {
  const [open, setOpen] = useState(false)
  const query = useRoomChecklistTemplate(ws, typeId, open)
  const typeName = usePlaceTypes(ws).data?.find((type) => type.id === typeId)?.name
  return <>
    <Button variant="outline" onClick={() => setOpen(true)}>Mẫu kiểm tra phòng</Button>
    {open && <FormDialog open title="Mẫu kiểm tra phòng" description={typeName} onOpenChange={(next) => !next && setOpen(false)}>
      {query.data ? <TemplateForm ws={ws} typeId={typeId} template={query.data} onClose={() => setOpen(false)} /> : query.isPending ? <ListSkeleton />
        : query.error && <ErrorState error={query.error as ApiError} onRetry={() => void query.refetch()} />}
    </FormDialog>}
  </>
}

function TemplateForm({ ws, typeId, template, onClose }: { ws: string; typeId: string; template: RoomChecklistTemplate; onClose: () => void }) {
  const client = useQueryClient()
  const save = useMutation({ mutationFn: (body: RoomChecklistTemplate) => saveRoomChecklist(ws, typeId, body), onSuccess: (next) => {
    client.setQueryData(roomChecklistKey(ws, typeId), next)
    refreshAfterWrites(client)
    onClose()
  } })
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const rules = [true, false].flatMap((required) => String(form.get(required ? 'required' : 'optional') ?? '').split(/\r?\n/)
      .map((line) => line.trim()).filter(Boolean).map((label) => ({ label, required })))
    save.mutate({ version: template.version, rules })
  }
  return <DialogForm onSubmit={submit} onCancel={onClose} submitLabel="Lưu mẫu" pending={save.isPending}
    errors={save.error ? [(save.error as ApiError).detail] : []}>
    <TextareaField name="required" label="Mục bắt buộc trước bàn giao" description="Mỗi dòng là một mục. Mẫu này áp dụng theo loại địa điểm." rows={4}
      defaultValue={template.rules.filter((rule) => rule.required).map((rule) => rule.label).join('\n')} />
    <TextareaField name="optional" label="Mục kiểm tra bổ sung" description="Mỗi dòng là một mục. Tối đa 20 mục cho cả mẫu." rows={3}
      defaultValue={template.rules.filter((rule) => !rule.required).map((rule) => rule.label).join('\n')} />
  </DialogForm>
}

export function ReadinessChecklist({ ws, stay }: { ws: string; stay: Stay }) {
  const query = useStayChecklist(ws, stay.id, stay.stage !== 'RECORDED' && stay.stage !== 'CANCELLED')
  if (!query.data?.steps.length) return null
  return <ChecklistEntries key={`${query.data.version}-${query.data.templateVersion}`} ws={ws} stay={stay} checklist={query.data} />
}

function ChecklistEntries({ ws, stay, checklist }: { ws: string; stay: Stay; checklist: StayChecklist }) {
  const [editing, setEditing] = useState(false)
  useOperationAnchor(checklist.steps)
  const client = useQueryClient()
  const update = (next: StayChecklist) => { client.setQueryData(stayChecklistKey(ws, stay.id), next); refreshAfterWrites(client) }
  const issue = useMutation({ mutationFn: (position: number) => openChecklistIssue(ws, stay.id, position), onSuccess: update })
  const save = useMutation({ mutationFn: (answers: ChecklistAnswer[]) => saveStayChecklist(ws, stay.id, {
    templateVersion: checklist.templateVersion, version: checklist.version, answers,
  }), onSuccess: (next) => { update(next); setEditing(false) } })
  const remaining = checklist.steps.filter((step) => step.required && step.outcome !== 'PASS').length
  return <Section id="kiem-tra-phong" title="Kiểm tra phòng trước bàn giao" actions={stay.stage === 'PLANNED' &&
    <Button variant="outline" onClick={() => setEditing(true)}>Ghi kết quả kiểm tra</Button>}>
    {remaining > 0 && <p className="supporting-text">Còn {remaining} mục bắt buộc chưa đạt.</p>}
    <RowList>{checklist.steps.map((step) => <li key={step.position} className="flex flex-wrap items-start justify-between gap-3 px-4 py-4 sm:px-5">
      <div className="min-w-0 flex-1 basis-52 space-y-1">
        <h3 className="record-title">{step.label}</h3>
        {step.required && <p className="supporting-text">Bắt buộc trước bàn giao</p>}
        {step.note && <p className="record-note">{step.note}</p>}
      </div>
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        <ToneBadge tone={step.outcome === 'PASS' ? 'success' : step.outcome === 'FAIL' ? 'warning' : 'neutral'}>{OUTCOME[step.outcome]}</ToneBadge>
        {step.prepId ? <Link className="inline-block py-1 text-sm font-medium text-primary hover:underline" to={`/w/${ws}/work?source=${encodeURIComponent(`PLACE_PREP:${step.prepId}`)}`}>Xem việc xử lý</Link>
          : step.outcome === 'FAIL' && stay.stage === 'PLANNED' && <Button variant="outline" size="sm" disabled={issue.isPending}
            onClick={() => issue.mutate(step.position)}>Mở việc xử lý</Button>}
      </div>
    </li>)}</RowList>
    {issue.error && <p role="alert" className="text-sm text-destructive">{(issue.error as ApiError).detail}</p>}
    {editing && <FormDialog open title="Ghi kết quả kiểm tra phòng" description={stay.placeName} onOpenChange={(open) => !open && setEditing(false)}>
      <DialogForm onCancel={() => setEditing(false)} pending={save.isPending} submitLabel="Lưu kết quả" errors={save.error ? [(save.error as ApiError).detail] : []}
        onSubmit={(event) => {
          event.preventDefault()
          const form = new FormData(event.currentTarget)
          save.mutate(checklist.steps.map((step) => ({ position: step.position, outcome: String(form.get(`outcome-${step.position}`)) as ChecklistOutcome,
            note: String(form.get(`note-${step.position}`) ?? '').trim() || undefined })))
        }}>
        {checklist.steps.map((step) => <fieldset key={step.position} className="min-w-0 space-y-2 border-b pb-3">
          <legend className="record-title">{step.label}</legend>
          <SelectField name={`outcome-${step.position}`} label={`Kết quả · ${step.label}`} options={OPTIONS} defaultValue={step.outcome} />
          <TextareaField name={`note-${step.position}`} label={`Ghi chú · ${step.label}`} maxLength={500} rows={2} defaultValue={step.note ?? ''} />
        </fieldset>)}
      </DialogForm>
    </FormDialog>}
  </Section>
}
