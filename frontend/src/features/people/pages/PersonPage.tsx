import { MapPinPlusIcon, PencilIcon, Trash2Icon } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useParams } from 'react-router'

import { ActionMenu } from '@/components/common/ActionMenu'
import { PersonAvatar } from '@/components/common/PersonAvatar'
import { Stack } from '@/components/page/Stack'
import { RecordHeader } from '@/components/page/RecordHeader'
import { RecordView } from '@/components/page/RecordView'
import { Toolbar } from '@/components/page/Section'
import { UrlTabs } from '@/components/page/UrlTabs'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { thumbnailUrl } from '@/features/media'
import { formatDate, formatDateTime } from '@/lib/format'

import { DeletePersonDialog } from '../components/DeletePersonDialog'
import { OccupancyActions } from '../components/OccupancyActions'
import { OccupancyFormDialog } from '../components/OccupancyFormDialog'
import { OccupancyList } from '../components/OccupancyList'
import { OccupancyTimelineCard } from '../components/OccupancyTimeline'
import { PersonFormDialog } from '../components/PersonFormDialog'
import { PersonHistoryTab } from '../components/PersonHistoryTab'
import { PersonInfoTab } from '../components/PersonInfoTab'
import { GENDER_LABEL } from '../labels'
import { useOccupanciesOfPerson, usePerson } from '../queries'
import type { PersonDetail } from '../types'

const SLOTS = [
  { value: 'ownerships', label: 'Sở hữu' },
  { value: 'items', label: 'Đồ đạc' },
  { value: 'photos', label: 'Ảnh' },
] as const

/**
 * Nội dung của những tab thuộc nghiệp vụ khác (chỗ người này sở hữu, đồ của người này). Trang người không nhập các
 * feature đó; `app/` ghép chúng vào. Tab không có nội dung thì không hiện.
 */
export type PersonTabSlots = Partial<Record<(typeof SLOTS)[number]['value'], (ws: string, person: PersonDetail) => ReactNode>>

/** Nút "Xếp chỗ" cho một người, do `app/` ghép vào tab nơi ở (nghiệp vụ lượt). */
export type PlanStaySlot = (ws: string, person: PersonDetail) => ReactNode

/** Trang `/w/:workspaceId/people/:personId`: hồ sơ một người, những nơi họ đã, đang ở, và đồ của họ. */
export function PersonPage({ tabs = {}, planStay }: { tabs?: PersonTabSlots; planStay?: PlanStaySlot }) {
  const { workspaceId = '', personId } = useParams()
  return (
    <RecordView
      id={personId}
      query={usePerson(workspaceId, personId)}
      notFound={{ description: 'Người này không có, hoặc đã bị xoá.', homeHref: `/w/${workspaceId}/people` }}
    >
      {(person) => <PersonView ws={workspaceId} person={person} slots={tabs} planStay={planStay} />}
    </RecordView>
  )
}

function PersonView({ ws, person, slots, planStay }: { ws: string; person: PersonDetail; slots: PersonTabSlots; planStay?: PlanStaySlot }) {
  const [dialog, setDialog] = useState<'edit' | 'delete' | null>(null)
  return (
    <Stack>
      <RecordHeader
        trail={[{ label: 'Người', to: `/w/${ws}/people` }]}
        media={
          <PersonAvatar
            name={person.fullName}
            photoUrl={person.avatarFileId ? thumbnailUrl(ws, person.avatarFileId) : null}
            size="xl"
          />
        }
        title={person.fullName}
        facts={[
          { label: 'Giới tính', value: person.gender && <Badge variant="secondary">{GENDER_LABEL[person.gender]}</Badge> },
          { label: 'Ngày sinh', value: person.dateOfBirth && formatDate(person.dateOfBirth) },
          { label: 'Cập nhật', value: `Sửa lần cuối ${formatDateTime(person.updatedAt)}` },
        ]}
        actions={
          <>
            <Button variant="outline" onClick={() => setDialog('edit')}>
              <PencilIcon aria-hidden="true" />
              Sửa
            </Button>
            <ActionMenu
              label="Thao tác khác"
              variant="page"
              groups={[[{ label: 'Xoá', icon: Trash2Icon, destructive: true, onSelect: () => setDialog('delete') }]]}
            />
          </>
        }
      />
      <UrlTabs
        tabs={[
          { value: 'info', label: 'Thông tin', content: <PersonInfoTab ws={ws} person={person} /> },
          { value: 'places', label: 'Nơi ở', content: <PersonPlacesTab ws={ws} person={person} planStay={planStay} /> },
          ...SLOTS.flatMap(({ value, label }) => (slots[value] ? [{ value, label, content: slots[value](ws, person) }] : [])),
          { value: 'history', label: 'Lịch sử', content: <PersonHistoryTab ws={ws} person={person} /> },
        ]}
      />
      <PersonFormDialog
        ws={ws}
        mode="edit"
        person={person}
        open={dialog === 'edit'}
        onOpenChange={(open) => setDialog(open ? 'edit' : null)}
      />
      <DeletePersonDialog ws={ws} person={person} open={dialog === 'delete'} onOpenChange={(open) => setDialog(open ? 'delete' : null)} />
    </Stack>
  )
}

/** Tab "Nơi ở": mọi nơi người này đã và đang ở, mới nhất trước. Có nút "Xếp chỗ" thì "Thêm nơi ở" (ghi theo ngày) lùi xuống nút phụ. */
function PersonPlacesTab({ ws, person, planStay }: { ws: string; person: PersonDetail; planStay?: PlanStaySlot }) {
  const stays = useOccupanciesOfPerson(ws, person.id)
  const [adding, setAdding] = useState(false)
  return (
    <Stack>
      <Toolbar
        actions={
          <>
            {planStay?.(ws, person)}
            <Button variant={planStay ? 'outline' : 'default'} onClick={() => setAdding(true)}>
              <MapPinPlusIcon aria-hidden="true" />
              Thêm nơi ở
            </Button>
          </>
        }
      />
      <OccupancyTimelineCard ws={ws} owner={{ personId: person.id }} />
      <OccupancyList
        ws={ws}
        label="Nơi ở"
        list={stays}
        show="place"
        empty="Chưa ở đâu."
        actions={(row) => <OccupancyActions ws={ws} row={row} />}
      />
      <OccupancyFormDialog
        ws={ws}
        mode="create"
        person={{ id: person.id, fullName: person.fullName }}
        open={adding}
        onOpenChange={setAdding}
      />
    </Stack>
  )
}
