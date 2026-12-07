import { CircleCheckIcon } from 'lucide-react'

import { ButtonLink } from '@/components/common/ButtonLink'
import { ToneBadge } from '@/components/data/ToneBadge'
import { Button } from '@/components/ui/button'

import type { ImportReport } from '../types'

/** Bước ③ xong: đã lưu bao nhiêu hồ sơ, theo sheet, và lối đi tiếp. */
export function ImportResult({ ws, report, onAgain }: { ws: string; report: ImportReport; onAgain: () => void }) {
  const base = `/w/${ws}`
  const links = [
    { to: base, label: 'Tổng quan' },
    { to: `${base}/people`, label: 'Người' },
    { to: `${base}/items`, label: 'Đồ đạc' },
    { to: `${base}/activity`, label: 'Hoạt động' },
  ]
  return (
    <div className="flex flex-col gap-4 rounded-lg border bg-card p-6">
      <p className="flex items-center gap-2 text-lg font-semibold">
        <CircleCheckIcon aria-hidden="true" className="size-6 text-success" />
        Đã nhập {report.totals.rows} hồ sơ
      </p>
      <ul className="flex flex-wrap gap-2 text-sm">
        {report.sheets.map((sheet) => (
          <li key={sheet.sheet}>
            <ToneBadge tone="neutral">{`${sheet.name}: ${sheet.rows}`}</ToneBadge>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-2">
        {links.map((link) => (
          <ButtonLink key={link.to} to={link.to} variant="outline" size="sm">
            {link.label}
          </ButtonLink>
        ))}
        <Button size="sm" onClick={onAgain}>
          Nhập file khác
        </Button>
      </div>
    </div>
  )
}
