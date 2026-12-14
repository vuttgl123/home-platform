import { PlusIcon, Trash2Icon } from 'lucide-react'

import { SelectField } from '@/components/form/SelectField'
import { TextField } from '@/components/form/TextField'
import { Button } from '@/components/ui/button'
import { useItemsAtPlace } from '@/features/items'

import { OUTCOME_LABEL } from '../labels'
import type { HandoverKind, LineOutcome } from '../types'
import { freeLine, isFollowed, itemLine, type LineDraft, type LineErrors } from './handoverLines'
import { PersonSelect } from './PersonSelect'

const ALL_OUTCOMES = Object.keys(OUTCOME_LABEL) as LineOutcome[]

/**
 * Các mục của một biên bản (spec Đợt 13, H9): thêm món đang ở địa điểm hoặc gõ tên tự do; mỗi mục có số
 * lượng, tình trạng, ghi chú. Ở biên bản trả, mục theo biên bản nhận hiện số "theo biên bản nhận" và không
 * bỏ được; kết quả Thiếu, Hỏng, Chưa đối chiếu được mở thêm người xử lý và hạn (H10).
 *
 * @param hasBaseline lượt có biên bản nhận đã xác nhận: mục thêm ở biên bản trả mặc định là "Phát sinh"
 */
export function HandoverLinesEditor({
  ws,
  placeId,
  kind,
  hasBaseline,
  lines,
  onChange,
  errors,
}: {
  ws: string
  placeId: string
  kind: HandoverKind
  hasBaseline: boolean
  lines: LineDraft[]
  onChange: (lines: LineDraft[]) => void
  errors: LineErrors
}) {
  const items = useItemsAtPlace(ws, placeId, false)
  const addedOutcome: LineOutcome | null = kind === 'CHECK_IN' ? null : hasBaseline ? 'EXTRA' : 'OK'
  const available = items.items.filter((item) => !lines.some((line) => line.itemId === item.id))
  const update = (key: string, change: Partial<LineDraft>) => onChange(lines.map((line) => (line.key === key ? { ...line, ...change } : line)))
  let added = 0

  return (
    <section aria-label="Các mục bàn giao" className="flex flex-col gap-3">
      <h3 className="text-sm font-medium">Các mục bàn giao</h3>
      {lines.length === 0 && (
        <p className="text-sm text-muted-foreground">
          {kind === 'CHECK_IN' ? 'Chưa có mục nào: chỉ giao chỗ.' : 'Chưa có mục nào.'}
        </p>
      )}
      {lines.map((line) => {
        const free = line.baselineLineId == null && line.itemId == null
        const name = free ? `Mục thêm ${++added}` : line.label
        const problem = errors[line.key]
        return (
          <fieldset key={line.key} className="flex flex-col gap-3 rounded-lg border p-3">
            <legend className="sr-only">{name}</legend>
            <div className="flex items-start justify-between gap-2">
              <div className="flex flex-col text-sm" aria-hidden="true">
                <span className="font-medium">{free ? name : line.label}</span>
                {line.itemCode && <span className="text-xs text-muted-foreground tabular-nums">{line.itemCode}</span>}
              </div>
              {line.baselineLineId == null && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Bỏ ${name}`}
                  onClick={() => onChange(lines.filter((other) => other.key !== line.key))}
                >
                  <Trash2Icon aria-hidden="true" />
                </Button>
              )}
            </div>
            {free && (
              <TextField
                label="Tên mục"
                required
                maxLength={200}
                value={line.label}
                onChange={(event) => update(line.key, { label: event.target.value })}
                error={problem?.label}
              />
            )}
            <div className="grid gap-3 sm:grid-cols-2">
              <TextField
                label="Số lượng"
                type="number"
                min={0}
                max={1_000_000}
                step={1}
                inputMode="numeric"
                value={line.qty}
                onChange={(event) => update(line.key, { qty: event.target.value })}
                error={problem?.qty}
                description={line.expectedQty != null ? `Theo biên bản nhận: ${line.expectedQty}` : undefined}
              />
              {kind === 'CHECK_OUT' && (
                <SelectField
                  label="Kết quả"
                  value={line.outcome ?? 'OK'}
                  onChange={(event) => update(line.key, { outcome: event.target.value as LineOutcome })}
                  options={(line.baselineLineId != null ? ALL_OUTCOMES.filter((outcome) => outcome !== 'EXTRA') : ALL_OUTCOMES).map(
                    (outcome) => ({ value: outcome, label: OUTCOME_LABEL[outcome] }),
                  )}
                />
              )}
              <TextField
                label="Tình trạng"
                maxLength={200}
                value={line.condition}
                onChange={(event) => update(line.key, { condition: event.target.value })}
              />
              <TextField label="Ghi chú mục" maxLength={500} value={line.note} onChange={(event) => update(line.key, { note: event.target.value })} />
            </div>
            {kind === 'CHECK_OUT' && isFollowed(line) && (
              <div className="grid gap-3 rounded-md bg-muted/50 p-3 sm:grid-cols-2">
                <PersonSelect
                  ws={ws}
                  label="Người xử lý"
                  value={line.assignee}
                  onChange={(assignee) => update(line.key, { assignee })}
                  description="Để trống nếu chưa phân công"
                />
                <TextField label="Hạn xử lý" type="date" value={line.dueOn} onChange={(event) => update(line.key, { dueOn: event.target.value })} />
              </div>
            )}
          </fieldset>
        )
      })}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
        {available.length > 0 && (
          <div className="sm:w-72">
            <SelectField
              label="Thêm món ở địa điểm"
              value=""
              onChange={(event) => {
                const item = available.find((candidate) => candidate.id === event.target.value)
                if (item) onChange([...lines, itemLine(item, addedOutcome)])
              }}
              options={[
                { value: '', label: 'Chọn món…' },
                ...available.map((item) => ({ value: item.id, label: [item.name, item.code].filter(Boolean).join(' · ') })),
              ]}
            />
          </div>
        )}
        <Button type="button" variant="outline" size="sm" onClick={() => onChange([...lines, freeLine(addedOutcome)])}>
          <PlusIcon aria-hidden="true" />
          Thêm mục khác
        </Button>
      </div>
    </section>
  )
}
