import { QueryListView } from '@/components/data/QueryListView'
import { RowList } from '@/components/data/RowList'
import { Section, SectionLink } from '@/components/page/Section'

import { useRecentActivity } from '../queries'
import { ActivityRow } from './ActivityRow'

/** Mấy thay đổi mới nhất của không gian, cùng dòng với trang Hoạt động, kèm liên kết mở trang đó. */
export function RecentActivity({ ws }: { ws: string }) {
  const recent = useRecentActivity(ws)
  return (
    <Section title="Hoạt động gần đây" actions={<SectionLink to={`/w/${ws}/activity`}>Xem tất cả</SectionLink>}>
      <QueryListView query={recent} empty="Chưa có hoạt động nào.">
        {(entries) => (
          <RowList ordered>
            {entries.map((entry) => (
              <ActivityRow key={`${entry.entityType}:${entry.entityId}:${entry.versionNo}`} ws={ws} entry={entry} />
            ))}
          </RowList>
        )}
      </QueryListView>
    </Section>
  )
}
