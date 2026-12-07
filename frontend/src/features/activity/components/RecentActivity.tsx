import { Link } from 'react-router'

import { RowList } from '@/components/data/RowList'
import { EmptyNote } from '@/components/feedback/EmptyState'
import { ErrorState } from '@/components/feedback/ErrorState'
import { ListSkeleton } from '@/components/feedback/ListSkeleton'
import { Section } from '@/components/page/Section'

import { useRecentActivity } from '../queries'
import { ActivityRow } from './ActivityRow'

/** Mấy thay đổi mới nhất của không gian, cùng dòng với trang Hoạt động, kèm liên kết mở trang đó. */
export function RecentActivity({ ws }: { ws: string }) {
  const recent = useRecentActivity(ws)
  return (
    <Section
      title="Hoạt động gần đây"
      actions={
        <Link to={`/w/${ws}/activity`} className="text-sm font-medium text-primary underline-offset-4 hover:underline">
          Xem tất cả
        </Link>
      }
    >
      {recent.isPending ? (
        <ListSkeleton />
      ) : recent.isError ? (
        <ErrorState error={recent.error} onRetry={() => void recent.refetch()} />
      ) : recent.data.length === 0 ? (
        <EmptyNote>Chưa có hoạt động nào.</EmptyNote>
      ) : (
        <RowList ordered>
          {recent.data.map((entry) => (
            <ActivityRow key={`${entry.entityType}:${entry.entityId}:${entry.versionNo}`} ws={ws} entry={entry} />
          ))}
        </RowList>
      )}
    </Section>
  )
}
