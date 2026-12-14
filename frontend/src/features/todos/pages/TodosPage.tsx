import { ListChecksIcon } from 'lucide-react'
import { useParams, useSearchParams } from 'react-router'

import { ButtonLink } from '@/components/common/ButtonLink'
import { CursorListView } from '@/components/data/CursorListView'
import { FilterChips } from '@/components/data/FilterChips'
import { RowList } from '@/components/data/RowList'
import { EmptyState } from '@/components/feedback/EmptyState'
import { PageHeader } from '@/components/page/PageHeader'
import { Stack } from '@/components/page/Stack'

import { TodoRow } from '../components/TodoRow'
import { TODO_KIND_LABEL, TODO_KINDS } from '../labels'
import { useTodos, useTodoSummary } from '../queries'
import type { TodoKind } from '../types'

/**
 * Trang `/w/:workspaceId/todos`: đồ hỏng, bảo hành sắp hết, bảo trì tới hạn, việc của các lượt ở (sắp nhận,
 * trả chỗ, xem lại, giấy tờ, chênh lệch bàn giao), chỗ cần chuẩn bị và các hạn tuỳ biến, gấp nhất trước
 * (spec Đợt 8, L5; Đợt 13, H13). Loại đang lọc nằm trên URL (`?kind=`).
 */
export function TodosPage() {
  const { workspaceId = '' } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const requested = searchParams.get('kind')
  const kind = TODO_KINDS.includes(requested as TodoKind) ? (requested as TodoKind) : null
  const list = useTodos(workspaceId, kind)
  const summary = useTodoSummary(workspaceId).data

  return (
    <Stack>
      <PageHeader title="Việc cần làm" description="Những thứ cần để ý trong không gian này, việc gấp nhất trước."
        actions={<ButtonLink to={`/w/${workspaceId}/work`} variant="outline">Theo dõi xử lý</ButtonLink>} />
      <FilterChips
        label="Loại"
        any="Tất cả"
        options={TODO_KINDS.map((value) => ({ value, label: TODO_KIND_LABEL[value] }))}
        value={kind}
        onChange={(next) => setSearchParams(next ? { kind: next } : {}, { replace: true })}
        counts={summary ? { total: summary.total, of: summary.byKind } : undefined}
      />
      <CursorListView
        list={list}
        empty={<EmptyState icon={ListChecksIcon} title="Không có việc gì cần làm" description="Đồ hỏng, bảo hành sắp hết, bảo trì tới hạn, người sắp đến hay sắp trả chỗ và chỗ cần chuẩn bị sẽ hiện ở đây." />}
      >
        {(todos) => (
          <RowList>
            {todos.map((todo) => (
              <TodoRow key={todo.id} ws={workspaceId} todo={todo} showWorkLink />
            ))}
          </RowList>
        )}
      </CursorListView>
    </Stack>
  )
}
