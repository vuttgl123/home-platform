import { useState } from 'react'

import { DialogForm } from '@/components/form/DialogForm'
import { FormDialog } from '@/components/form/FormDialog'
import { SelectField } from '@/components/form/SelectField'
import { TextareaField } from '@/components/form/TextareaField'
import { TextField } from '@/components/form/TextField'
import { toast } from '@/components/ui/toast'
import { PersonChoiceField, RELATION_LABEL, usePersonChoice, type Relation } from '@/features/people'
import { PlaceField, type PlaceSearchResult } from '@/features/places'
import { todayInBusinessZone } from '@/lib/dates'

import { usePlanStay } from '../queries'
import { CapacityGate } from './CapacityGate'
import { isCapacityRefusal, useCapacityGate } from './useCapacityGate'
import { endBefore, hasErrors, optional, requiredDate } from './stayForm'

/** "Chủ" ghi ở phần Sở hữu, không xếp chỗ. */
const RELATIONS = (Object.keys(RELATION_LABEL) as Relation[]).filter((relation) => relation !== 'OWNER')

type Subject = { place?: { id: string; name: string }; person?: { id: string; fullName: string } }
type PlanDefaults = { initialRange?: { first: string; last: string } }

/**
 * Xếp chỗ (spec Đợt 13, H8): tạo lượt chờ nhận cho một người ở một địa điểm. Mở từ một địa điểm thì chọn người
 * (hoặc thêm người mới); mở từ trang một người thì chọn địa điểm. Kiểm sức chứa theo H7.
 */
export function PlanStayDialog({
  ws,
  open,
  onOpenChange,
  ...subject
}: { ws: string; open: boolean; onOpenChange: (open: boolean) => void } & Subject & PlanDefaults) {
  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Xếp chỗ"
      description={subject.place ? `Tại ${subject.place.name}` : subject.person?.fullName}
    >
      <PlanForm ws={ws} onDone={() => onOpenChange(false)} {...subject} />
    </FormDialog>
  )
}

function PlanForm({
  ws,
  onDone,
  place: fixedPlace,
  person: fixedPerson,
  initialRange,
}: { ws: string; onDone: () => void } & Subject & PlanDefaults) {
  const plan = usePlanStay(ws)
  const person = usePersonChoice(ws)
  const [chosenPlace, setChosenPlace] = useState<PlaceSearchResult | null>(null)
  const [relation, setRelation] = useState<Relation>('RESIDENT')
  const [start, setStart] = useState(() => initialRange?.first ?? todayInBusinessZone())
  const [end, setEnd] = useState(initialRange?.last ?? '')
  const [note, setNote] = useState('')
  const [errors, setErrors] = useState<Record<string, string | undefined>>({})
  const place = fixedPlace ?? chosenPlace
  const gate = useCapacityGate(ws, place?.id ?? null, { startDate: start, endDate: end || undefined }, plan.error)

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    const found = {
      person: !fixedPerson && person.choice == null ? 'Chọn một người, hoặc thêm người mới' : undefined,
      place: place == null ? 'Chọn một địa điểm' : undefined,
      start: requiredDate(start, 'ngày nhận dự kiến'),
      end: endBefore(start, end),
    }
    setErrors(found)
    const overCapacityReason = gate.prepare()
    if (hasErrors(found) || overCapacityReason === false || place == null) return
    const personId = fixedPerson?.id ?? (await person.resolve())?.id
    if (personId == null) return
    plan.mutate(
      {
        placeId: place.id,
        personId,
        relation,
        plannedStartDate: start,
        plannedEndDate: optional(end),
        note: optional(note),
        overCapacityReason,
      },
      {
        onSuccess: (created) => {
          toast.add({ title: `Đã xếp chỗ cho ${created.personFullName} ở ${created.placeName}`, type: 'success' })
          onDone()
        },
      },
    )
  }

  return (
    <DialogForm
      onSubmit={(event) => void submit(event)}
      onCancel={onDone}
      submitLabel="Xếp chỗ"
      pending={plan.isPending || person.isCreating}
      disabled={gate.blocked}
      errors={plan.error && !isCapacityRefusal(plan.error) ? [plan.error.detail] : []}
      notice={place && <CapacityGate placeName={place.name} gate={gate} />}
    >
      {!fixedPerson && <PersonChoiceField ws={ws} state={person} error={person.choice == null ? errors.person : undefined} />}
      {!fixedPlace && (
        <PlaceField
          ws={ws}
          label="Địa điểm"
          searchLabel="Tìm địa điểm"
          required
          error={chosenPlace == null ? errors.place : undefined}
          value={chosenPlace}
          onChange={setChosenPlace}
        />
      )}
      <SelectField
        label="Quan hệ"
        options={RELATIONS.map((value) => ({ value, label: RELATION_LABEL[value] }))}
        value={relation}
        onChange={(event) => setRelation(event.target.value as Relation)}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Ngày nhận dự kiến" type="date" required value={start} onChange={(event) => setStart(event.target.value)} error={errors.start} />
        <TextField
          label="Ngày cuối dự kiến"
          type="date"
          description="Để trống nếu chưa biết"
          value={end}
          onChange={(event) => setEnd(event.target.value)}
          error={errors.end}
        />
      </div>
      <TextareaField label="Ghi chú" rows={2} maxLength={500} value={note} onChange={(event) => setNote(event.target.value)} />
    </DialogForm>
  )
}
