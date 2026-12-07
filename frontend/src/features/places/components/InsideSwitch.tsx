import { SwitchField } from '@/components/form/SwitchField'

import { useChildren } from '../queries'

/**
 * Công tắc "Cả bên trong" của các tab trên trang địa điểm: xem cả những gì ở các chỗ bên trong nó (cả
 * toà nhà). Địa điểm không có chỗ con thì không hiện gì.
 */
export function InsideSwitch({
  ws,
  placeId,
  checked,
  onChange,
}: {
  ws: string
  placeId: string
  checked: boolean
  onChange: (checked: boolean) => void
}) {
  // Cùng cache với cây và tab Bên trong.
  const children = useChildren(ws, placeId)
  if (children.items.length === 0) return null
  return <SwitchField label="Cả bên trong" checked={checked} onChange={onChange} />
}
