import { ButtonLink } from '@/components/common/ButtonLink'
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/empty'

/**
 * Thứ được hỏi tới không có.
 * @param title mặc định "Không tìm thấy"
 * @param description câu giải thích, mặc định cho một đường dẫn
 * @param homeHref nơi nút quay về trỏ tới
 */
export function NotFoundState({
  title = 'Không tìm thấy',
  description = 'Đường dẫn này không còn, hoặc chưa từng có.',
  homeHref = '/',
  homeLabel = 'Về trang đầu',
}: {
  title?: string
  description?: string
  homeHref?: string
  homeLabel?: string
}) {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyTitle>{title}</EmptyTitle>
        <EmptyDescription>{description}</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <ButtonLink to={homeHref} variant="outline">
          {homeLabel}
        </ButtonLink>
      </EmptyContent>
    </Empty>
  )
}
