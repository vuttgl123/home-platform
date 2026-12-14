import {
  ArrowRightLeftIcon,
  BanIcon,
  CalendarClockIcon,
  CalendarPlusIcon,
  DoorClosedIcon,
  LogInIcon,
  LogOutIcon,
  MessageSquareTextIcon,
  PencilLineIcon,
  RotateCcwIcon,
} from 'lucide-react'
import { useState } from 'react'

import { ActionMenu } from '@/components/common/ActionMenu'
import { Button } from '@/components/ui/button'

import type { Stay } from '../types'
import {
  CancelStayDialog,
  ContactDialog,
  CorrectStayDialog,
  ExtendDialog,
  MoveStayDialog,
  ReinstateDialog,
  ReportReturnDialog,
  RescheduleDialog,
} from './ChangeStayDialogs'
import { CheckInDialog } from './CheckInDialog'
import { CheckOutDialog } from './CheckOutDialog'

type Dialog = 'check-in' | 'check-out' | 'reschedule' | 'extend' | 'contact' | 'report-return' | 'cancel' | 'reinstate' | 'move' | 'correct'

/**
 * Thao tác của một lượt theo giai đoạn (spec Đợt 13, H8): bước kế tiếp là một nút, các thao tác khác trong menu.
 * Dòng ghi theo ngày đang ở chỉ có "Trả chỗ"; dòng ghi theo ngày khác không có thao tác.
 */
export function StayActions({ ws, stay, reschedule = false }: { ws: string; stay: Stay; reschedule?: boolean }) {
  const [dialog, setDialog] = useState<Dialog | null>(reschedule && stay.stage === 'PLANNED' ? 'reschedule' : null)
  const open = (next: Dialog) => () => setDialog(next)
  const shared = { ws, stay, onOpenChange: (isOpen: boolean) => !isOpen && setDialog(null) }

  const primary =
    stay.stage === 'PLANNED'
      ? { label: 'Nhận chỗ', icon: LogInIcon, dialog: 'check-in' as const }
      : stay.stage === 'ACTIVE' || (stay.stage === 'RECORDED' && stay.status === 'CURRENT')
        ? { label: 'Trả chỗ', icon: LogOutIcon, dialog: 'check-out' as const }
        : stay.stage === 'CANCELLED'
          ? { label: 'Khôi phục', icon: RotateCcwIcon, dialog: 'reinstate' as const }
          : null
  const correct = { label: 'Đính chính ngày', icon: PencilLineIcon, onSelect: open('correct') }
  const contact = { label: 'Ghi liên hệ', icon: MessageSquareTextIcon, onSelect: open('contact') }
  const menu =
    stay.stage === 'PLANNED'
      ? [[{ label: 'Dời lịch / đổi chỗ', icon: CalendarClockIcon, onSelect: open('reschedule') }, contact], [
          { label: 'Hủy lượt', icon: BanIcon, destructive: true, onSelect: open('cancel') },
        ]]
      : stay.stage === 'ACTIVE'
        ? [
            [
              { label: 'Gia hạn', icon: CalendarPlusIcon, onSelect: open('extend') },
              { label: 'Chuyển chỗ', icon: ArrowRightLeftIcon, onSelect: open('move') },
              { label: 'Báo đã dọn', icon: DoorClosedIcon, onSelect: open('report-return') },
              contact,
            ],
            [correct],
          ]
        : stay.stage === 'ENDED'
          ? [[correct]]
          : []
  if (primary == null && menu.length === 0) return null

  return (
    <div role="group" aria-label="Thao tác với lượt" className="flex items-center gap-2">
      {primary && (
        <Button onClick={open(primary.dialog)}>
          <primary.icon aria-hidden="true" />
          {primary.label}
        </Button>
      )}
      {menu.length > 0 && <ActionMenu label="Thao tác khác" variant="page" groups={menu} />}
      {primary?.dialog === 'check-in' && <CheckInDialog {...shared} open={dialog === 'check-in'} />}
      {primary?.dialog === 'check-out' && <CheckOutDialog {...shared} open={dialog === 'check-out'} />}
      <RescheduleDialog {...shared} open={dialog === 'reschedule'} />
      <ExtendDialog {...shared} open={dialog === 'extend'} />
      <ContactDialog {...shared} open={dialog === 'contact'} />
      <ReportReturnDialog {...shared} open={dialog === 'report-return'} />
      <CancelStayDialog {...shared} open={dialog === 'cancel'} />
      <ReinstateDialog {...shared} open={dialog === 'reinstate'} />
      <MoveStayDialog {...shared} open={dialog === 'move'} />
      <CorrectStayDialog {...shared} open={dialog === 'correct'} />
    </div>
  )
}
