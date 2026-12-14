import type { Column } from '@/components/data/DataTable'
import { formatMoney } from '@/lib/money'

import { COST_KINDS, WORK_COST_KIND } from '../labels'
import type { CostAmounts } from '../types'

/** Các cột tiền của mọi bảng chi phí: ba loại rồi tổng. Loại không chi gì hiện "—", để mắt chỉ dừng ở chỗ có tiền. */
export function amountColumns<T extends CostAmounts>(includeWork = false): Column<T>[] {
  return [
    ...COST_KINDS.map(
      ({ kind, label }): Column<T> => ({ header: label, align: 'end', cell: (row) => (row[kind] === '0' ? null : formatMoney(row[kind])) }),
    ),
    ...(includeWork ? [{ header: WORK_COST_KIND.label, align: 'end', cell: (row: T) => row.operation && row.operation !== '0' ? formatMoney(row.operation) : null } satisfies Column<T>] : []),
    { header: 'Tổng', align: 'end', phone: 'aside', className: 'font-medium', cell: (row) => formatMoney(row.total) },
  ]
}
