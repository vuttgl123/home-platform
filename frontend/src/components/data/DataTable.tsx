import { cn } from 'cn'
import type { MouseEvent, ReactNode } from 'react'

import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from '@/components/ui/table'

/** Một cột: tiêu đề và cách vẽ ô. Mẫu lo phần còn lại, cả trên điện thoại. */
export type Column<T> = {
  header: string
  /** Giá trị trống (`null`, `undefined`, chuỗi rỗng) hiện "—". */
  cell: (row: T) => ReactNode
  /** `end`: canh phải, chữ số đều nhau; dùng cho số. */
  align?: 'start' | 'end'
  /**
   * Chỗ của ô khi dòng thành thẻ trên điện thoại: `title` ở góc trái trên, `aside` ở góc phải trên
   * (nhãn trạng thái), `line` (mặc định) là một dòng nhỏ "Nhãn: giá trị", `hidden` không hiện.
   */
  phone?: 'title' | 'aside' | 'line' | 'hidden'
  /** Ô ở dòng tổng cuối bảng; có ở một cột là bảng có dòng tổng. */
  footer?: ReactNode
  className?: string
}

const PHONE_CELL = {
  title: 'max-sm:col-start-1 max-sm:row-start-1 max-sm:p-0',
  aside: 'max-sm:col-start-2 max-sm:row-start-1 max-sm:p-0',
  line: "max-sm:col-span-full max-sm:p-0 max-sm:text-left max-sm:text-xs max-sm:text-muted-foreground max-sm:before:mr-1 max-sm:before:content-[attr(data-label)_':']",
  hidden: 'max-sm:hidden',
} as const

const INTERACTIVE = 'a, button, input, select, textarea, label, [role="button"], [role="checkbox"], [role="switch"]'

/**
 * Bấm vào chỗ trống của dòng thì đi theo liên kết chính (`RowLink`), giữ cả Ctrl hay ⌘ để mở thẻ mới.
 * Bỏ qua khi bấm vào nút hay liên kết khác, khi đang bôi đen chữ để chép, và khi sự kiện nổi lên từ
 * một hộp thoại mở từ dòng (hộp thoại nằm ngoài dòng trong DOM nhưng trong dòng theo cây React).
 */
function followRowLink(event: MouseEvent<HTMLTableRowElement>) {
  const target = event.target as Element
  if (!event.currentTarget.contains(target) || target.closest(INTERACTIVE) || window.getSelection()?.toString()) return
  event.currentTarget
    .querySelector('a[data-row-link]')
    ?.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true, ctrlKey: event.ctrlKey, metaKey: event.metaKey, shiftKey: event.shiftKey }))
}

/**
 * Bảng dùng cho mọi danh sách bản ghi. Dưới mốc `sm`, mỗi dòng thành một thẻ: cùng một bảng, chỉ đổi CSS.
 *
 * @param label tên của bảng cho công cụ đọc màn hình
 * @param actions nút hay menu ở cuối mỗi dòng
 * @param isMuted dòng chữ mờ (đã lưu trữ)
 */
export function DataTable<T extends { id: string }>({
  label,
  columns,
  rows,
  actions,
  isMuted,
}: {
  label: string
  columns: Column<T>[]
  rows: T[]
  actions?: (row: T) => ReactNode
  isMuted?: (row: T) => boolean
}) {
  const hasFooter = columns.some((column) => column.footer != null)
  return (
    <div className="overflow-hidden rounded-lg border bg-card">
      <Table aria-label={label} className="max-sm:block">
        <TableHeader className="max-sm:sr-only">
          <TableRow>
            {columns.map((column) => (
              <TableHead key={column.header} className={cn(column.align === 'end' && 'text-right')}>
                {column.header}
              </TableHead>
            ))}
            {actions && (
              <TableHead>
                <span className="sr-only">Thao tác</span>
              </TableHead>
            )}
          </TableRow>
        </TableHeader>
        <TableBody className="max-sm:block">
          {rows.map((row) => (
            <TableRow
              key={row.id}
              onClick={followRowLink}
              className={cn(
                'has-[a[data-row-link]]:cursor-pointer max-sm:grid max-sm:grid-cols-[1fr_auto_auto] max-sm:items-start max-sm:gap-x-2 max-sm:gap-y-1 max-sm:px-4 max-sm:py-3',
                isMuted?.(row) && 'text-muted-foreground',
              )}
            >
              {columns.map((column) => {
                const value = column.cell(row)
                const blank = value == null || value === ''
                const phone = column.phone ?? 'line'
                return (
                  <TableCell
                    key={column.header}
                    data-label={column.header}
                    className={cn(
                      column.align === 'end' && 'text-right tabular-nums',
                      PHONE_CELL[phone],
                      blank && phone === 'line' && 'max-sm:hidden',
                      column.className,
                    )}
                  >
                    {blank ? '—' : value}
                  </TableCell>
                )
              })}
              {actions && (
                <TableCell className="w-0 py-1 text-right whitespace-nowrap max-sm:col-start-3 max-sm:row-start-1 max-sm:w-auto max-sm:p-0">{actions(row)}</TableCell>
              )}
            </TableRow>
          ))}
        </TableBody>
        {hasFooter && (
          <TableFooter className="max-sm:block">
            <TableRow className="max-sm:flex max-sm:justify-between max-sm:px-4 max-sm:py-3">
              {columns.map((column) => (
                <TableCell
                  key={column.header}
                  className={cn('max-sm:p-0', column.footer == null && 'max-sm:hidden', column.align === 'end' && 'text-right tabular-nums')}
                >
                  {column.footer}
                </TableCell>
              ))}
              {actions && <TableCell className="max-sm:hidden" />}
            </TableRow>
          </TableFooter>
        )}
      </Table>
    </div>
  )
}
