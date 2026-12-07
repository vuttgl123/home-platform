import { cn } from 'cn'
import { CircleCheckIcon, CircleXIcon, InfoIcon, TriangleAlertIcon } from 'lucide-react'
import { useState } from 'react'

import { DataTable } from '@/components/data/DataTable'
import { FilterTabs } from '@/components/data/FilterTabs'
import { ToneBadge } from '@/components/data/ToneBadge'
import { TONE_CLASS, type Tone } from '@/components/data/tones'
import { EmptyNote } from '@/components/feedback/EmptyState'
import { SwitchField } from '@/components/form/SwitchField'
import { Stack } from '@/components/page/Stack'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'

import { PAGE_SIZE, sheetSummary } from '../report'
import type { ImportReport, RowReport, SheetReport } from '../types'

function toneOf(sheet: SheetReport): Tone {
  return sheet.errors > 0 ? 'danger' : sheet.warnings > 0 ? 'warning' : 'neutral'
}

/**
 * Bước ②: dải số, lỗi cả file, ghi chú, rồi bảng từng dòng theo tab của sheet. Có lỗi thì công tắc
 * "chỉ dòng lỗi" bật sẵn và tab đầu tiên có lỗi được chọn.
 */
export function ReportView({ report }: { report: ImportReport }) {
  const firstWithErrors = report.sheets.findIndex((sheet) => sheet.errors > 0)
  const [tab, setTab] = useState(String(Math.max(firstWithErrors, 0)))
  const [onlyProblems, setOnlyProblems] = useState(report.totals.errors > 0)
  const [limit, setLimit] = useState(PAGE_SIZE)
  const sheet = report.sheets[Number(tab)]

  return (
    <Stack>
      {report.sheets.length > 0 ? (
        <ul aria-label="Tóm tắt" className="flex flex-wrap gap-2 text-sm">
          {report.sheets.map((item) => (
            <li key={item.sheet}>
              <ToneBadge tone={toneOf(item)}>{sheetSummary(item)}</ToneBadge>
            </li>
          ))}
        </ul>
      ) : null}
      {report.fileErrors.length > 0 ? (
        <Alert variant="destructive">
          <TriangleAlertIcon aria-hidden="true" />
          <AlertTitle>Không đọc được file</AlertTitle>
          <AlertDescription>
            <ul className="list-disc pl-4">
              {report.fileErrors.map((error) => (
                <li key={error}>{error}</li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      ) : null}
      {report.notices.length > 0 ? (
        <Alert role="status">
          <InfoIcon aria-hidden="true" />
          <AlertTitle>Ghi chú</AlertTitle>
          <AlertDescription>
            <ul className="list-disc pl-4">
              {report.notices.map((notice) => (
                <li key={notice}>{notice}</li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      ) : null}
      {sheet ? (
        <div className="flex flex-col gap-3">
          <FilterTabs
            label="Sheet"
            tabs={report.sheets.map((item, index) => ({
              value: String(index),
              label: (
                <>
                  {item.name}
                  <CountBadge sheet={item} />
                </>
              ),
            }))}
            value={tab}
            onChange={(next) => {
              setTab(next)
              setLimit(PAGE_SIZE)
            }}
          />
          <SwitchField
            label="Chỉ hiện dòng có lỗi hoặc cảnh báo"
            checked={onlyProblems}
            onChange={(checked) => {
              setOnlyProblems(checked)
              setLimit(PAGE_SIZE)
            }}
          />
          <SheetTable
            label={sheet.name}
            rows={onlyProblems ? sheet.items.filter((row) => row.status !== 'OK') : sheet.items}
            limit={limit}
            onShowMore={() => setLimit((current) => current + PAGE_SIZE)}
          />
        </div>
      ) : null}
    </Stack>
  )
}

function CountBadge({ sheet }: { sheet: SheetReport }) {
  const count = sheet.errors || sheet.warnings
  if (count === 0) return null
  return (
    <span className={cn('rounded-full px-1.5 text-xs tabular-nums', TONE_CLASS[toneOf(sheet)])}>
      {count}
      <span className="sr-only">{sheet.errors > 0 ? ' lỗi' : ' cảnh báo'}</span>
    </span>
  )
}

function SheetTable({ label, rows, limit, onShowMore }: { label: string; rows: RowReport[]; limit: number; onShowMore: () => void }) {
  if (rows.length === 0) return <EmptyNote>Không có dòng nào có lỗi hay cảnh báo</EmptyNote>
  return (
    <>
      <DataTable
        label={label}
        rows={rows.slice(0, limit).map((row) => ({ ...row, id: String(row.row) }))}
        columns={[
          { header: 'Dòng', phone: 'aside', className: 'w-16 align-top tabular-nums text-muted-foreground', cell: (row) => row.row },
          { header: 'Hồ sơ', phone: 'title', className: 'align-top font-medium whitespace-normal', cell: (row) => row.label },
          { header: 'Kết quả', className: 'align-top whitespace-normal', cell: (row) => <RowResult row={row} /> },
        ]}
      />
      {rows.length > limit ? (
        <Button variant="outline" className="self-center" onClick={onShowMore}>
          Hiện thêm
        </Button>
      ) : null}
    </>
  )
}

function RowResult({ row }: { row: RowReport }) {
  if (row.messages.length === 0) {
    return (
      <span className="inline-flex items-center gap-1.5 text-success-foreground">
        <CircleCheckIcon aria-hidden="true" className="size-4" />
        Ổn
      </span>
    )
  }
  return (
    <ul className="flex flex-col gap-1">
      {row.messages.map((message, index) => (
        <li
          key={index}
          className={cn(
            'flex flex-wrap items-baseline gap-1.5',
            message.level === 'ERROR' ? 'text-danger-foreground' : 'text-warning-foreground',
          )}
        >
          {message.level === 'ERROR' ? (
            <CircleXIcon aria-hidden="true" className="size-3.5 shrink-0 self-center" />
          ) : (
            <TriangleAlertIcon aria-hidden="true" className="size-3.5 shrink-0 self-center" />
          )}
          <span className="sr-only">{message.level === 'ERROR' ? 'Lỗi:' : 'Cảnh báo:'}</span>
          {message.column ? (
            <span className="rounded border border-current/30 px-1 text-xs">{message.column}</span>
          ) : null}
          <span>{message.text}</span>
        </li>
      ))}
    </ul>
  )
}
