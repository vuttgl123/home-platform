import { useState } from 'react'

import { currentUserId } from '@/api'
import { CursorListView } from '@/components/data/CursorListView'
import { RowList, RowListButton } from '@/components/data/RowList'
import { ToneBadge } from '@/components/data/ToneBadge'
import { Toolbar } from '@/components/page/Section'
import { Stack } from '@/components/page/Stack'
import { Button } from '@/components/ui/button'
// oxlint-disable-next-line no-restricted-imports -- ô chọn đầu dòng, không có chữ bên cạnh.
import { Checkbox } from '@/components/ui/checkbox'
import { formatDateTime } from '@/lib/format'

import { ACTION_LABEL, ACTION_TONE } from '../labels'
import { useVersions } from '../queries'
import type { EntityKind, SnapshotRow } from '../types'
import { CompareDialog } from './CompareDialog'
import { VersionDialog } from './VersionDialog'

/**
 * Tab "Lịch sử" của một địa điểm, người hay món đồ: các version mới nhất trước; bấm một version để
 * xem nội dung và khôi phục, chọn hai version để so sánh. Không biết gì về nghiệp vụ: nơi dùng cho
 * nhãn của các trường, các trường của một bản, và cách cập nhật cache sau khi khôi phục.
 *
 * @param snapshotRows các trường của một bản, dùng cho cả hộp xem và hộp so sánh; `null` khi danh
 *   mục để hiện chúng (tên loại, mục tuỳ biến) còn đang tải
 * @param currentVersion `version` hiện tại của bản ghi, gửi kèm lệnh khôi phục
 * @param onReload lấy bản mới nhất của bản ghi sau một lần 409 "đã có người sửa"
 */
export function HistoryTab<Snapshot>({
  ws,
  kind,
  id,
  currentVersion,
  fieldLabels,
  snapshotRows,
  onRestored,
  onReload,
}: {
  ws: string
  kind: EntityKind
  id: string
  currentVersion: number
  fieldLabels: Record<string, string>
  snapshotRows: ((snapshot: Snapshot) => SnapshotRow[]) | null
  onRestored: (restored: unknown) => void
  onReload: () => Promise<unknown>
}) {
  const versions = useVersions(ws, kind, id)
  const [open, setOpen] = useState<number | null>(null)
  // Theo thứ tự chọn: chọn dòng thứ ba thì bỏ dòng được chọn sớm nhất.
  const [chosen, setChosen] = useState<number[]>([])
  const [comparing, setComparing] = useState(false)
  const me = currentUserId()

  function toggle(versionNo: number) {
    setChosen((current) =>
      current.includes(versionNo) ? current.filter((no) => no !== versionNo) : [...current, versionNo].slice(-2),
    )
  }

  return (
    <Stack>
      <Toolbar
        actions={
          <Button type="button" variant="outline" disabled={chosen.length !== 2} onClick={() => setComparing(true)}>
            So sánh
          </Button>
        }
      >
        <p className="text-sm text-muted-foreground">Bấm một bản để xem, hoặc chọn hai bản để so sánh.</p>
      </Toolbar>
      <CursorListView list={versions} empty="Chưa có bản nào.">
        {(items) => (
          <RowList ordered>
            {items.map((version) => {
              const fields = (version.changedFields ?? []).map((field) => fieldLabels[field] ?? field)
              return (
                <li key={version.versionNo} className="flex items-start">
                  <span className="flex pt-3.5 pl-4">
                    <Checkbox
                      checked={chosen.includes(version.versionNo)}
                      onCheckedChange={() => toggle(version.versionNo)}
                      aria-label={`Chọn v${version.versionNo} để so sánh`}
                    />
                  </span>
                  <RowListButton
                    aria-label={`v${version.versionNo}`}
                    onClick={() => setOpen(version.versionNo)}
                    className="flex min-w-0 flex-1 flex-col justify-center gap-1 text-sm"
                  >
                    <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="font-medium">v{version.versionNo}</span>
                      <ToneBadge tone={ACTION_TONE[version.action]}>{ACTION_LABEL[version.action]}</ToneBadge>
                      {version.versionNo === currentVersion && <ToneBadge tone="primary">Hiện tại</ToneBadge>}
                      <span className="text-muted-foreground">
                        {formatDateTime(version.changedAt)} · {version.changedBy === me ? 'Bạn' : 'Người dùng khác'}
                      </span>
                    </span>
                    {fields.length > 0 && <span className="text-muted-foreground">Đã đổi: {fields.join(', ')}</span>}
                    {version.note && <span className="italic">{version.note}</span>}
                  </RowListButton>
                </li>
              )
            })}
          </RowList>
        )}
      </CursorListView>
      {open != null && (
        <VersionDialog<Snapshot>
          ws={ws}
          kind={kind}
          id={id}
          versionNo={open}
          currentVersion={currentVersion}
          snapshotRows={snapshotRows}
          onRestored={onRestored}
          onReload={onReload}
          onOpenChange={(next) => !next && setOpen(null)}
        />
      )}
      {comparing && chosen.length === 2 && (
        <CompareDialog<Snapshot>
          ws={ws}
          kind={kind}
          id={id}
          versionNos={[chosen[0], chosen[1]]}
          snapshotRows={snapshotRows}
          onOpenChange={(next) => !next && setComparing(false)}
        />
      )}
    </Stack>
  )
}
