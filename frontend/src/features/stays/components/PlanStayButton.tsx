import { CalendarPlusIcon } from 'lucide-react'
import { useState } from 'react'

import { Button } from '@/components/ui/button'

import { PlanStayDialog } from './PlanStayDialog'

/**
 * Nút "Xếp chỗ" trên tab người ở của một địa điểm (chọn người) hay tab nơi ở của một người (chọn chỗ).
 * `app/` đặt nó vào trang của nghiệp vụ người, vì nghiệp vụ người không nhập nghiệp vụ lượt.
 */
export function PlanStayButton({
  ws,
  place,
  person,
}: {
  ws: string
  place?: { id: string; name: string }
  person?: { id: string; fullName: string }
}) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <CalendarPlusIcon aria-hidden="true" />
        Xếp chỗ
      </Button>
      <PlanStayDialog ws={ws} open={open} onOpenChange={setOpen} place={place} person={person} />
    </>
  )
}
