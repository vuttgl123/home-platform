import { SearchIcon, SlidersHorizontalIcon, XIcon } from 'lucide-react'
import { useState, type ReactNode } from 'react'

import { Button } from '@/components/ui/button'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Sheet, SheetContent, SheetFooter, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { useIsMobile } from '@/hooks/use-mobile'

/**
 * Hàng tìm và lọc trên mọi trang danh sách. Máy tính: mọi ô trên một hàng. Điện thoại: ô tìm và nút
 * "Bộ lọc" mở một tấm trượt, để kết quả hiện ngay màn hình đầu.
 *
 * @param children các ô lọc (`FilterSelect`, `FilterCheck`…)
 * @param activeCount số điều kiện đang bật, không tính ô tìm
 * @param onClear bỏ mọi điều kiện (giữ ô tìm); nút "Bỏ lọc" chỉ hiện khi có điều kiện đang bật
 */
export function FilterBar({
  search,
  activeCount,
  onClear,
  children,
}: {
  search?: { label: string; placeholder: string; value: string; onChange: (value: string) => void }
  activeCount: number
  onClear: () => void
  children?: ReactNode
}) {
  const isMobile = useIsMobile()
  const [open, setOpen] = useState(false)

  const searchField = search && (
    <InputGroup className="min-w-0 flex-1 md:max-w-72 md:basis-60">
      <InputGroupAddon>
        <SearchIcon aria-hidden="true" />
      </InputGroupAddon>
      <InputGroupInput
        type="search"
        aria-label={search.label}
        placeholder={search.placeholder}
        value={search.value}
        onChange={(event) => search.onChange(event.target.value)}
      />
    </InputGroup>
  )
  const clearButton = activeCount > 0 && (
    <Button variant="ghost" onClick={onClear}>
      <XIcon aria-hidden="true" />
      Bỏ lọc
    </Button>
  )

  if (!isMobile) {
    return (
      <div role="group" aria-label="Tìm và lọc" data-layout="bar" className="group/filters flex flex-wrap items-center gap-2">
        {searchField}
        {children}
        {clearButton}
      </div>
    )
  }
  return (
    <div role="group" aria-label="Tìm và lọc" className="flex items-center gap-2">
      {searchField}
      {children && (
        <Button
          variant="outline"
          aria-label={activeCount > 0 ? `Bộ lọc, đang bật ${activeCount}` : 'Bộ lọc'}
          className={activeCount > 0 ? 'border-primary text-primary' : undefined}
          onClick={() => setOpen(true)}
        >
          <SlidersHorizontalIcon aria-hidden="true" />
          Bộ lọc
          {activeCount > 0 && <span className="rounded-full bg-primary px-1.5 text-xs text-primary-foreground tabular-nums">{activeCount}</span>}
        </Button>
      )}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="bottom" className="gap-0">
          <SheetHeader>
            <SheetTitle>Bộ lọc</SheetTitle>
          </SheetHeader>
          <div data-layout="sheet" className="group/filters flex min-h-0 flex-col gap-3 overflow-y-auto px-4 pt-1 pb-2">
            {children}
          </div>
          <SheetFooter className="flex-row *:flex-1">
            {clearButton}
            <Button onClick={() => setOpen(false)}>Xem kết quả</Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  )
}
