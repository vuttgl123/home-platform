import { useIsFetching } from '@tanstack/react-query'
import { PencilIcon, PlusIcon, Undo2Icon } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router'

import { ActionMenu } from '@/components/common/ActionMenu'
import { DataTable } from '@/components/data/DataTable'
import { QueryListView } from '@/components/data/QueryListView'
import { FormError } from '@/components/form/FormError'
import { SelectField } from '@/components/form/SelectField'
import { SwitchField } from '@/components/form/SwitchField'
import { TextField } from '@/components/form/TextField'
import { Section } from '@/components/page/Section'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { toast } from '@/components/ui/toast'
import { todayInBusinessZone } from '@/lib/dates'

import { codeRuleApi } from '../api'
import { codeExample, PREFIX_PATTERN } from '../codeRules'
import { useBackfillCodes, useCatalogWrite, useCodeRules, useCodeStatus, useItemCategories, usePlaceTypes } from '../queries'
import type { CodeRule, CodeTarget } from '../types'
import { CatalogEntryDialog } from './CatalogEntryDialog'

const DIGITS = [3, 4, 5, 6, 7, 8, 9]

const PREFIX_ERROR = '1 đến 10 chữ cái không dấu hoặc số, bắt đầu bằng chữ'

type Editing = { rule: CodeRule; label: string } | 'new'

/** Một dạng mã không có id riêng: đích và loại (hay nhóm) là khoá của nó. */
function ruleKey({ target, typeId }: { target: CodeTarget; typeId: string }): string {
  return `${target}:${typeId}`
}

/** Neo của phần này trên URL; nút "Cấp mã" ở Tổng quan dẫn tới `/catalog#ma-tu-cap`. */
const ANCHOR = 'ma-tu-cap'

/** Thời gian cuộn theo khi trang còn đổi cao sau lần cuộn đầu. */
const FOLLOW_MS = 3_000

/**
 * Cuộn tới phần tử `id`, rồi cuộn lại mỗi khi trang đổi cao trong `FOLLOW_MS`: có dữ liệu chỉ
 * tải sau dữ liệu khác, và phông chữ, bảng phía trên còn đẩy phần tử đi sau lần cuộn đầu. Người dùng tự
 * cuộn, chạm hay bấm phím thì thôi theo.
 * @returns hàm dừng theo
 */
function scrollAndFollow(id: string): () => void {
  const scroll = () => document.getElementById(id)?.scrollIntoView({ block: 'start' })
  scroll()
  if (typeof ResizeObserver === 'undefined') return () => {}
  const observer = new ResizeObserver(scroll)
  observer.observe(document.body)
  const events = ['wheel', 'touchstart', 'keydown'] as const
  const stop = () => {
    observer.disconnect()
    events.forEach((name) => window.removeEventListener(name, stop))
    window.clearTimeout(timer)
  }
  events.forEach((name) => window.addEventListener(name, stop, { passive: true }))
  const timer = window.setTimeout(stop, FOLLOW_MS)
  return stop
}

/**
 * Phần "Mã tự cấp": dạng mã của địa điểm và đồ đạc (chung, hoặc riêng cho một loại, một nhóm), và
 * nút cấp mã cho bản ghi có từ trước khi có mã tự cấp.
 */
export function CodeRuleSection({ ws }: { ws: string }) {
  const rules = useCodeRules(ws)
  const types = usePlaceTypes(ws).data ?? []
  const categories = useItemCategories(ws).data ?? []
  const [editing, setEditing] = useState<Editing | null>(null)
  const { hash } = useLocation()
  // Dẫn tới từ nút "Cấp mã" ở Tổng quan: cuộn tới phần này một lần, khi mọi thứ trên trang đã tải xong.
  // Các bảng phía trên (loại, nhóm, mục tuỳ biến) tải dần; cuộn sớm thì chúng đẩy phần này đi chỗ khác.
  const fetching = useIsFetching()
  const scrolled = useRef(false)
  const stopFollowing = useRef<(() => void) | null>(null)
  useEffect(() => {
    if (hash !== `#${ANCHOR}` || !rules.isSuccess || fetching !== 0 || scrolled.current) return
    scrolled.current = true
    stopFollowing.current = scrollAndFollow(ANCHOR)
  }, [hash, rules.isSuccess, fetching])
  useEffect(() => () => stopFollowing.current?.(), [])
  const remove = useCatalogWrite(ws, (rule: CodeRule) => codeRuleApi.remove(ws, rule.target, rule.typeId))
  const year = Number(todayInBusinessZone().slice(0, 4))

  function labelOf(rule: { target: CodeTarget; typeId: string }): string {
    if (rule.typeId === '0') return rule.target === 'PLACE' ? 'Mọi địa điểm' : 'Mọi đồ đạc'
    const name =
      rule.target === 'PLACE'
        ? types.find((type) => type.id === rule.typeId)?.name
        : categories.find((category) => category.id === rule.typeId)?.name
    return `${rule.target === 'PLACE' ? 'Loại' : 'Nhóm'}: ${name ?? `#${rule.typeId}`}`
  }

  return (
    <Section
      id={ANCHOR}
      title="Mã tự cấp"
      description="Mã của địa điểm và đồ đạc do hệ thống cấp và không sửa được. Đổi dạng mã chỉ áp dụng cho mã cấp từ nay."
      actions={
        <Button variant="outline" onClick={() => setEditing('new')}>
          <PlusIcon aria-hidden="true" />
          Thêm dạng riêng
        </Button>
      }
    >
      <BackfillBanner ws={ws} />
      <QueryListView query={rules} empty="Chưa có dạng mã nào.">
        {(list) => (
          <DataTable
            label="Mã tự cấp"
            rows={list.map((rule) => ({ ...rule, id: ruleKey(rule) }))}
            columns={[
              {
                header: 'Áp dụng cho',
                phone: 'title',
                // Dạng riêng thụt vào dưới dạng chung của cùng nhóm.
                cell: (rule) => <span className={rule.typeId === '0' ? 'font-medium' : 'pl-4'}>{labelOf(rule)}</span>,
              },
              { header: 'Tiền tố', className: 'text-xs tabular-nums', cell: (rule) => rule.prefix },
              { header: 'Số chữ số', align: 'end', cell: (rule) => rule.digits },
              { header: 'Theo năm', cell: (rule) => (rule.yearly ? 'Có' : 'Không') },
              {
                header: 'Ví dụ',
                className: 'text-xs tabular-nums',
                cell: (rule) => (
                  <>
                    <span>{codeExample(rule, year)}</span>
                    {rule.builtIn && <span className="ml-2 text-muted-foreground">(có sẵn)</span>}
                  </>
                ),
              },
            ]}
            actions={(rule) => (
              <ActionMenu
                label={`Thao tác với ${labelOf(rule)}`}
                groups={[
                  [{ label: 'Sửa', icon: PencilIcon, onSelect: () => setEditing({ rule, label: labelOf(rule) }) }],
                  [
                    !rule.builtIn && {
                      label: rule.typeId === '0' ? 'Về mặc định' : 'Bỏ dạng riêng',
                      icon: Undo2Icon,
                      disabled: remove.isPending,
                      onSelect: () => remove.mutate(rule, { onError: (error) => toast.add({ title: error.detail, type: 'error' }) }),
                    },
                  ],
                ]}
              />
            )}
          />
        )}
      </QueryListView>
      {editing && (
        <CodeRuleDialog
          ws={ws}
          editing={editing}
          rules={rules.data ?? []}
          choices={[
            ...types
              .filter((type) => !(rules.data ?? []).some((rule) => rule.target === 'PLACE' && rule.typeId === type.id))
              .map((type) => ({ target: 'PLACE' as const, typeId: type.id })),
            ...categories
              .filter((category) => !(rules.data ?? []).some((rule) => rule.target === 'ITEM' && rule.typeId === category.id))
              .map((category) => ({ target: 'ITEM' as const, typeId: category.id })),
          ].map((choice) => ({ ...choice, label: labelOf(choice) }))}
          year={year}
          onClose={() => setEditing(null)}
        />
      )}
    </Section>
  )
}

/** Dải "Có N địa điểm và M món đồ chưa có mã" với nút cấp mã; ẩn khi mọi bản ghi đã có mã. */
function BackfillBanner({ ws }: { ws: string }) {
  const status = useCodeStatus(ws)
  const backfill = useBackfillCodes(ws)
  const places = status.data?.placesWithoutCode ?? 0
  const items = status.data?.itemsWithoutCode ?? 0
  if (places + items === 0 && !backfill.isRunning) return null

  async function start() {
    try {
      const assigned = await backfill.run(places + items)
      toast.add({ title: `Đã cấp mã cho ${assigned} bản ghi`, type: 'success' })
    } catch {
      // Lỗi hiện ngay dưới dải thông báo.
    }
  }

  return (
    <Alert variant="warning">
      <AlertDescription className="flex flex-wrap items-center justify-between gap-3">
        <span>
          {backfill.isRunning
            ? `Đã cấp ${backfill.assigned} / ${backfill.total}…`
            : `Có ${places} địa điểm và ${items} món đồ chưa có mã.`}
        </span>
        <Button size="sm" disabled={backfill.isRunning} onClick={() => void start()}>
          Cấp mã
        </Button>
        <FormError messages={backfill.error ? [backfill.error.detail] : []} />
      </AlertDescription>
    </Alert>
  )
}

function CodeRuleDialog({
  ws,
  editing,
  rules,
  choices,
  year,
  onClose,
}: {
  ws: string
  editing: Editing
  rules: CodeRule[]
  choices: { target: CodeTarget; typeId: string; label: string }[]
  year: number
  onClose: () => void
}) {
  const existing = editing === 'new' ? null : editing.rule
  const [choice, setChoice] = useState(existing ? '' : choices[0] ? ruleKey(choices[0]) : '')
  const [prefix, setPrefix] = useState(existing?.prefix ?? '')
  const [digits, setDigits] = useState(existing?.digits ?? 6)
  const [yearly, setYearly] = useState(existing?.yearly ?? false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const [target, typeId] = existing ? [existing.target, existing.typeId] : (choice.split(':') as [CodeTarget, string])
  const otherTarget = target === 'PLACE' ? 'ITEM' : 'PLACE'
  const sharesPrefix = prefix !== '' && rules.some((rule) => rule.target === otherTarget && rule.prefix === prefix)

  function validate() {
    const next: Record<string, string> = {}
    if (!existing && choice === '') next.choice = 'Chọn một loại địa điểm hoặc nhóm đồ'
    if (!PREFIX_PATTERN.test(prefix)) next.prefix = PREFIX_ERROR
    setErrors(next)
    return Object.keys(next).length === 0
  }

  return (
    <CatalogEntryDialog
      ws={ws}
      title={existing ? `Dạng mã: ${editing === 'new' ? '' : editing.label}` : 'Thêm dạng riêng'}
      submitLabel="Lưu"
      done="Đã lưu dạng mã"
      validate={validate}
      save={() => codeRuleApi.put(ws, target, typeId, { prefix, digits, yearly })}
      onClose={onClose}
    >
      {!existing && (
        <SelectField
          label="Áp dụng cho"
          value={choice}
          onChange={(event) => setChoice(event.target.value)}
          options={choices.map((option) => ({ value: ruleKey(option), label: option.label }))}
          error={errors.choice}
        />
      )}
      <TextField
        label="Tiền tố"
        required
        autoComplete="off"
        value={prefix}
        onChange={(event) => setPrefix(event.target.value.toUpperCase())}
        error={errors.prefix}
      />
      <SelectField
        label="Số chữ số"
        value={String(digits)}
        onChange={(event) => setDigits(Number(event.target.value))}
        options={DIGITS.map((value) => ({ value: String(value), label: String(value) }))}
      />
      <SwitchField label="Bắt đầu lại mỗi năm" checked={yearly} onChange={setYearly} />
      <p className="tabular-nums text-sm">
        {`Ví dụ: ${PREFIX_PATTERN.test(prefix) ? codeExample({ prefix, digits, yearly }, year) : '—'}`}
      </p>
      {sharesPrefix && <p className="text-sm text-warning-foreground">Địa điểm và đồ đạc sẽ có mã giống nhau</p>}
    </CatalogEntryDialog>
  )
}
