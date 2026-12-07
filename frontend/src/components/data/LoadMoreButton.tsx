import { Button } from '@/components/ui/button'

/** Nút cuối một danh sách tải dần. */
export function LoadMoreButton({ onClick, isLoading }: { onClick: () => void; isLoading: boolean }) {
  return (
    <Button variant="outline" size="sm" className="self-center" disabled={isLoading} onClick={onClick}>
      {isLoading ? 'Đang tải…' : 'Tải thêm'}
    </Button>
  )
}
