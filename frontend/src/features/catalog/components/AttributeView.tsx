import { InfoList } from '@/components/page/InfoCard'

import { attributeRows } from '../attributes'
import type { FieldDef } from '../types'

/** Giá trị các mục tuỳ biến của một bản ghi (xem `attributeRows`); mục đã lưu trữ chữ mờ. */
export function AttributeView({ defs, values }: { defs: FieldDef[]; values: Record<string, unknown> | null }) {
  const rows = attributeRows(defs, values)
  if (rows.length === 0) {
    return null
  }
  return <InfoList rows={rows.map(({ key, label, display, archived }) => ({ key, label, value: display, muted: archived }))} />
}
