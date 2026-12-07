import { Link, useParams, useSearchParams } from 'react-router'

import { currentUserId } from '@/api'
import { CursorListView } from '@/components/data/CursorListView'
import { RowList } from '@/components/data/RowList'
import { PageHeader } from '@/components/page/PageHeader'
import { Stack } from '@/components/page/Stack'
import { LineTabsList } from '@/components/page/UrlTabs'
import { Tabs } from '@/components/ui/tabs'
import { formatDateTime } from '@/lib/format'

import { RestoreButton } from '../components/RestoreButton'
import { ENTITY_LABEL } from '../labels'
import { useTrash } from '../queries'
import type { EntityType, TrashEntry } from '../types'

const TYPES: EntityType[] = ['PLACE', 'PERSON', 'ITEM']
const TABS = TYPES.map((type) => ({ value: type, label: ENTITY_LABEL[type] }))

function isEntityType(value: string | null): value is EntityType {
  return TYPES.includes(value as EntityType)
}

/** Ngữ cảnh của một dòng: địa điểm nằm trong đâu, món đồ ở đâu. */
function contextOf(entry: TrashEntry): string | null {
  if (!entry.context) return null
  return entry.entityType === 'ITEM' ? `ở ${entry.context}` : `trong ${entry.context}`
}

/**
 * Trang `/w/:workspaceId/trash`: những gì đang bị xoá, mỗi loại một tab (trên URL `?type=`), mới xoá
 * trước. Khôi phục đưa bản ghi về đúng chỗ cũ; không có xoá hẳn.
 */
export function TrashPage() {
  const { workspaceId = '' } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const requested = searchParams.get('type')
  const type: EntityType = isEntityType(requested) ? requested : 'PLACE'
  const trash = useTrash(workspaceId, type)

  return (
    <Stack>
      <PageHeader
        title="Thùng rác"
        description={
          <>
            Những thứ đang bị xoá. Khôi phục để đưa chúng trở lại đúng chỗ cũ. Muốn xem mọi thay đổi thì{' '}
            <Link to={`/w/${workspaceId}/activity`} className="text-primary underline underline-offset-4">
              mở Hoạt động
            </Link>
            .
          </>
        }
      />
      <Tabs value={type} onValueChange={(value) => setSearchParams(value === 'PLACE' ? {} : { type: value as string }, { replace: true })}>
        <LineTabsList tabs={TABS} />
      </Tabs>
      <CursorListView list={trash} empty="Không có gì đang bị xoá.">
        {(entries) => (
          <RowList>
            {entries.map((entry) => (
              <li key={entry.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2.5 text-sm">
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="flex flex-wrap items-baseline gap-x-2">
                    <span className="font-medium">{entry.name}</span>
                    {entry.code && <span className="text-xs text-muted-foreground tabular-nums">{entry.code}</span>}
                    {contextOf(entry) && <span className="text-muted-foreground">{contextOf(entry)}</span>}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {entry.deletedBy === currentUserId() ? 'Bạn' : 'Người dùng khác'} xoá lúc {formatDateTime(entry.deletedAt)}
                  </span>
                </div>
                <RestoreButton ws={workspaceId} entityType={entry.entityType} entityId={entry.id} version={entry.version} name={entry.name} />
              </li>
            ))}
          </RowList>
        )}
      </CursorListView>
    </Stack>
  )
}
