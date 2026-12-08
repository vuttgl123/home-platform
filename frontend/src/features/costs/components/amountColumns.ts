import type { Column } from '@/components/data/DataTable'
import { formatMoney } from '@/lib/money'

import { COST_KINDS } from '../labels'
import type { CostAmounts } from '../types'

/** Các cột tiền của mọi bảng chi phí: ba loại rồi tổng. Loại không chi gì hiện "—", để mắt chỉ dừng ở chỗ có tiền. */
export function amountColumns<T extends CostAmounts>(): Column<T>[] {
  return [
    ...COST_KINDS.map(
      ({ kind, label }): Column<T> => ({ header: label, align: 'end', cell: (row) => (row[kind] === '0' ? null : formatMoney(row[kind])) }),
    ),
    { header: 'Tổng', align: 'end', phone: 'aside', className: 'font-medium', cell: (row) => formatMoney(row.total) },
  ]
}
