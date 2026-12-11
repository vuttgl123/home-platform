import { TriangleAlertIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'

import { ListSkeleton } from '@/components/feedback/ListSkeleton'
import { FormError } from '@/components/form/FormError'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'

import { useHandovers } from '../queries'
import type { Stay } from '../types'
import { handoverParts, type HandoverParts } from './handoverDraft'

/**
 * Thân hộp thoại nhận hay trả chỗ: chờ đọc xong biên bản của lượt rồi mới dựng form, để form bắt đầu
 * đúng từ nháp đã lưu và biên bản nhận.
 */
export function HandoverDialogBody({ ws, stay, children }: { ws: string; stay: Stay; children: (parts: HandoverParts) => ReactNode }) {
  const handovers = useHandovers(ws, stay.id)
  if (handovers.data) return children(handoverParts(handovers.data))
  // Cùng lề với thân của `DialogForm`, nên form hiện ra không làm hộp thoại nhảy.
  return (
    <div className="px-5 pt-1 pb-5">{handovers.error ? <FormError messages={[handovers.error.message]} /> : <ListSkeleton rows={3} />}</div>
  )
}

/** Địa điểm còn điều kiện "Cần chuẩn bị" mở (H8): không nhận chỗ được, chỉ tới trang địa điểm để xác nhận xong. */
export function PlaceNotReady({ ws, placeId }: { ws: string; placeId: string }) {
  return (
    <Alert variant="warning">
      <TriangleAlertIcon aria-hidden="true" />
      <AlertDescription>
        <p>Địa điểm đang cần chuẩn bị. Xác nhận xong các điều kiện ở trang địa điểm trước khi nhận chỗ.</p>
        <Link to={`/w/${ws}/places/${placeId}`} className="font-medium text-primary hover:underline">
          Mở trang địa điểm
        </Link>
      </AlertDescription>
    </Alert>
  )
}

/** Nút phụ "Lưu nháp": lưu phần đã soạn mà không xác nhận biên bản, không đổi lượt (H9). */
export function SaveDraftButton({ onClick, pending }: { onClick: () => void; pending: boolean }) {
  return (
    <Button type="button" variant="outline" onClick={onClick} disabled={pending}>
      Lưu nháp
    </Button>
  )
}
