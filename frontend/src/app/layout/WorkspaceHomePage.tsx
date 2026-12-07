import { FileUpIcon, MapPinIcon, PlusIcon, TagsIcon } from 'lucide-react'
import { useState } from 'react'

import { ButtonLink } from '@/components/common/ButtonLink'
import { EmptyState } from '@/components/feedback/EmptyState'
import { ErrorState } from '@/components/feedback/ErrorState'
import { FormError } from '@/components/form/FormError'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { usePlaceTypes, useSetupWorkspace } from '@/features/catalog'
import { OverviewPage, useOverview } from '@/features/overview'
import { PlaceFormDialog } from '@/features/places'

import { useWorkspaceId } from '../session/useSession'

/**
 * Trang `/w/:workspaceId`: chưa chọn địa điểm nào. Không gian đã có địa điểm thì hiện trang tổng quan;
 * chưa có danh mục thì mời tạo danh mục; chưa có địa điểm thì mời thêm địa điểm đầu tiên.
 */
export function WorkspaceHomePage() {
  const workspaceId = useWorkspaceId()
  const placeTypes = usePlaceTypes(workspaceId)
  const hasCatalog = (placeTypes.data?.length ?? 0) > 0
  const overview = useOverview(workspaceId, { enabled: hasCatalog })
  const [adding, setAdding] = useState(false)

  if (placeTypes.isError) {
    return <ErrorState error={placeTypes.error} onRetry={() => void placeTypes.refetch()} />
  }
  // Không gian được tạo mà bước chuẩn bị danh mục chưa chạy xong: chưa có loại địa điểm nào,
  // nên chưa thêm được địa điểm.
  if (placeTypes.data?.length === 0) {
    return <SetupNotice workspaceId={workspaceId} />
  }
  if (overview.isError) {
    return <ErrorState error={overview.error} onRetry={() => void overview.refetch()} />
  }
  if (overview.data == null) {
    return (
      <div className="flex flex-col gap-6" aria-label="Đang tải">
        <Skeleton className="h-8 w-40" />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
      </div>
    )
  }
  if (overview.data.places > 0) {
    return <OverviewPage ws={workspaceId} overview={overview.data} />
  }
  return (
    <>
      <EmptyState
        icon={MapPinIcon}
        title="Chọn một địa điểm trên cây"
        description="Thông tin, người ở và đồ đạc của địa điểm sẽ hiện ở đây."
        action={
          <div className="flex flex-wrap justify-center gap-2">
            <Button onClick={() => setAdding(true)}>
              <PlusIcon aria-hidden="true" />
              Thêm địa điểm
            </Button>
            <ButtonLink to={`/w/${workspaceId}/import`} variant="outline">
              <FileUpIcon aria-hidden="true" />
              Nhập từ Excel
            </ButtonLink>
          </div>
        }
      />
      <PlaceFormDialog ws={workspaceId} mode="create" parent={null} open={adding} onOpenChange={setAdding} />
    </>
  )
}

function SetupNotice({ workspaceId }: { workspaceId: string }) {
  const setup = useSetupWorkspace(workspaceId)
  return (
    <EmptyState
      icon={TagsIcon}
      title="Không gian chưa có danh mục"
      description="Cần có loại địa điểm (toà nhà, tầng, phòng…) trước khi thêm địa điểm đầu tiên."
      action={
        <>
          <FormError messages={setup.error ? [setup.error.detail] : []} />
          <Button disabled={setup.isPending} onClick={() => setup.mutate()}>
            Tạo danh mục mặc định
          </Button>
        </>
      }
    />
  )
}
