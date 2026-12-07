import { ReissueCodeDialog } from '@/components/form/ReissueCodeDialog'
import { useReload } from '@/components/form/useReload'
import { toast } from '@/components/ui/toast'

import { useFetchFreshPlace, useReissuePlaceCode } from '../queries'
import type { PlaceDetail } from '../types'

/** "Cấp mã mới" (hoặc "Cấp mã" khi chưa có) cho một địa điểm. */
export function ReissuePlaceCodeDialog({
  ws,
  place,
  open,
  onOpenChange,
}: {
  ws: string
  place: PlaceDetail
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const reissue = useReissuePlaceCode(ws)
  const fetchFresh = useFetchFreshPlace(ws)
  const reload = useReload(async () => {
    await fetchFresh(place.id)
    reissue.reset()
  })

  return (
    <ReissueCodeDialog
      open={open}
      onOpenChange={onOpenChange}
      name={place.name}
      code={place.code ?? null}
      pending={reissue.isPending}
      error={reissue.error}
      reload={reload}
      onConfirm={() =>
        reissue.mutate(place, {
          onSuccess: (updated) => {
            toast.add({ title: `Mã mới: ${updated.code}`, type: 'success' })
            onOpenChange(false)
          },
        })
      }
      onClose={reissue.reset}
    />
  )
}
