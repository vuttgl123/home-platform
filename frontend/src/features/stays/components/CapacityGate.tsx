import { BanIcon, TriangleAlertIcon } from 'lucide-react'

import { CheckField } from '@/components/form/CheckField'
import { TextField } from '@/components/form/TextField'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { FieldError } from '@/components/ui/field'
import { formatDate } from '@/lib/format'

import type { CapacityGate as Gate, DateRange } from './useCapacityGate'

/** Các ngày đầy, gộp liền nhau: "19/12/2026 – 20/12/2026, 24/12/2026". */
function formatRanges(ranges: DateRange[]): string {
  return ranges.map((range) => (range.from === range.to ? formatDate(range.from) : `${formatDate(range.from)} – ${formatDate(range.to)}`)).join(', ')
}

/**
 * Phần sức chứa đặt trên hàng nút của form đổi kế hoạch (spec Đợt 13, H7): sức chứa 0 thì chặn; đã đủ người
 * thì hiện các ngày đầy và đòi lý do; chưa đặt sức chứa thì đòi đánh dấu đã kiểm tra chỗ thực tế.
 */
export function CapacityGate({ placeName, gate }: { placeName: string; gate: Gate }) {
  return <>
    {gate.conditional && !gate.blocked && <Alert variant="warning">
      <TriangleAlertIcon aria-hidden="true" />
      <AlertDescription>Khoảng xếp này cần kiểm tra lại quyết định mở phòng trước khi giao.</AlertDescription>
    </Alert>}
    <CapacityFields placeName={placeName} gate={gate} />
  </>
}

function CapacityFields({ placeName, gate }: { placeName: string; gate: Gate }) {
  const { state } = gate
  if (state.kind === 'suspended') return <Alert variant="destructive">
    <BanIcon aria-hidden="true" />
    <AlertDescription><p>{`${placeName} đang tạm ngưng xếp chỗ trong khoảng này.`}</p>
      {state.reason && <p>{state.reason}</p>}</AlertDescription>
  </Alert>
  if (state.kind === 'closed') {
    return (
      <Alert variant="destructive">
        <BanIcon aria-hidden="true" />
        <AlertDescription>{`${placeName} không nhận người ở (sức chứa 0).`}</AlertDescription>
      </Alert>
    )
  }
  if (state.kind === 'unset') {
    return (
      <div className="flex flex-col gap-2">
        <Alert variant="warning">
          <TriangleAlertIcon aria-hidden="true" />
          <AlertDescription>{`Chưa đặt sức chứa cho ${placeName}, nên không đếm được chỗ còn trống.`}</AlertDescription>
        </Alert>
        <CheckField label="Tôi đã kiểm tra chỗ thực tế" checked={gate.checked} onChange={gate.setChecked} />
        {gate.problems.checked && <FieldError>{gate.problems.checked}</FieldError>}
      </div>
    )
  }
  if (state.kind === 'full') {
    return (
      <div className="flex flex-col gap-3">
        <Alert variant="warning">
          <TriangleAlertIcon aria-hidden="true" />
          <AlertDescription>
            <p>{`${placeName} đã đủ người trong khoảng này. Vẫn xếp được nếu ghi lý do.`}</p>
            {state.fullRanges.length > 0 && <p>{`Ngày đầy: ${formatRanges(state.fullRanges)}`}</p>}
          </AlertDescription>
        </Alert>
        <TextField
          label="Lý do vượt sức chứa"
          required
          maxLength={500}
          value={gate.reason}
          onChange={(event) => gate.setReason(event.target.value)}
          error={gate.problems.reason}
        />
      </div>
    )
  }
  return null
}
