import { MapPinPlusIcon, MoreHorizontalIcon, PencilIcon, Trash2Icon } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'

import { PersonAvatar } from '@/components/common/PersonAvatar'
import { WithTooltip } from '@/components/common/WithTooltip'
import { ErrorState } from '@/components/feedback/ErrorState'
import { NotFoundState } from '@/components/feedback/NotFoundState'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { thumbnailUrl } from '@/features/media'
import { formatDate } from '@/lib/format'
import { isId } from '@/lib/ids'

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

const TABS = [
  { value: 'info', label: 'Thông tin' },
  { value: 'places', label: 'Nơi ở' },
  { value: 'ownerships', label: 'Sở hữu' },
  { value: 'items', label: 'Đồ đạc' },
  { value: 'photos', label: 'Ảnh' },
  { value: 'history', label: 'Lịch sử' },
] as const

type Tab = (typeof TABS)[number]['value']

/**
 * Nội dung của những tab thuộc nghiệp vụ khác (chỗ người này sở hữu, đồ của người này). Trang người không nhập các
 * feature đó; `app/` ghép chúng vào. Tab không có nội dung thì không hiện.
 */
export type PersonTabSlots = Partial<Record<'ownerships' | 'items' | 'photos', (ws: string, person: PersonDetail) => ReactNode>>

/** Trang `/w/:workspaceId/people/:personId`: hồ sơ một người, những nơi họ đã, đang ở, và đồ của họ. */
export function PersonPage({ tabs = {} }: { tabs?: PersonTabSlots }) {
  const slotted = (value: Tab): value is 'ownerships' | 'items' | 'photos' => value === 'ownerships' || value === 'items' || value === 'photos'
  const shown = TABS.filter((entry) => !slotted(entry.value) || tabs[entry.value] != null)
  const isTab = (value: string | null): value is Tab => shown.some((entry) => entry.value === value)
  const { workspaceId = '', personId } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const requested = searchParams.get('tab')
  const tab: Tab = isTab(requested) ? requested : 'info'
  const person = usePerson(workspaceId, personId)
  const [dialog, setDialog] = useState<'edit' | 'delete' | null>(null)

  if (!isId(personId) || person.error?.isNotFound) {
    return <NotFoundState description="Người này không có, hoặc đã bị xoá." homeHref={`/w/${workspaceId}/people`} />
  }
  if (person.error) {
    return <ErrorState error={person.error} onRetry={() => void person.refetch()} />
  }
  if (!person.data) {
    return (
      <div className="flex flex-col gap-3" aria-label="Đang tải">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-8 w-64" />
      </div>
    )
  }
  const detail = person.data

  return (
    <div className="flex flex-col gap-6">
      <PersonHeader
        ws={workspaceId}
        person={detail}
        onEdit={() => setDialog('edit')}
        onDelete={() => setDialog('delete')}
      />
      <Tabs
        value={tab}
        onValueChange={(value) => setSearchParams(value === 'info' ? {} : { tab: value as Tab }, { replace: true })}
      >
        <TabsList variant="line" className="w-full justify-start overflow-x-auto overflow-y-hidden">
          {shown.map(({ value, label }) => (
            <TabsTrigger key={value} value={value} className="flex-none">
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
        <TabsContent value="info" className="pt-4">
          <PersonInfoTab ws={workspaceId} person={detail} />
        </TabsContent>
        <TabsContent value="places" className="pt-4">
          <PersonPlacesTab ws={workspaceId} person={detail} />
        </TabsContent>
        {(['ownerships', 'items', 'photos'] as const).map(
          (value) =>
            tabs[value] && (
              <TabsContent key={value} value={value} className="pt-4">
                {tabs[value](workspaceId, detail)}
              </TabsContent>
            ),
        )}
        <TabsContent value="history" className="pt-4">
          <PersonHistoryTab ws={workspaceId} person={detail} />
        </TabsContent>
      </Tabs>
      <PersonFormDialog
        ws={workspaceId}
        mode="edit"
        person={detail}
        open={dialog === 'edit'}
        onOpenChange={(open) => setDialog(open ? 'edit' : null)}
      />
      <DeletePersonDialog
        ws={workspaceId}
        person={detail}
        open={dialog === 'delete'}
        onOpenChange={(open) => setDialog(open ? 'delete' : null)}
      />
    </div>
  )
}

function PersonHeader({
  ws,
  person,
  onEdit,
  onDelete,
}: {
  ws: string
  person: PersonDetail
  onEdit: () => void
  onDelete: () => void
}) {
  return (
    <header className="flex flex-col gap-3">
      <Link to={`/w/${ws}/people`} className="w-fit text-sm text-muted-foreground hover:text-foreground">
        Người
      </Link>
      <div className="flex flex-wrap items-start gap-x-4 gap-y-2">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <PersonAvatar
            name={person.fullName}
            photoUrl={person.avatarFileId ? thumbnailUrl(ws, person.avatarFileId) : null}
            size="lg"
            className="size-12"
          />
          <h1 className="min-w-0 text-2xl font-semibold tracking-tight break-words">{person.fullName}</h1>
        </div>
        <div className="flex shrink-0 gap-2">
          <Button variant="outline" onClick={onEdit}>
            <PencilIcon aria-hidden="true" />
            Sửa
          </Button>
          <DropdownMenu>
            <WithTooltip label="Thao tác khác">
              <DropdownMenuTrigger render={<Button variant="outline" size="icon" aria-label="Thao tác khác" />}>
                <MoreHorizontalIcon aria-hidden="true" />
              </DropdownMenuTrigger>
            </WithTooltip>
            <DropdownMenuContent align="end" className="min-w-40">
              <DropdownMenuItem variant="destructive" onClick={onDelete}>
                <Trash2Icon aria-hidden="true" />
                Xoá
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      <dl className="flex flex-wrap items-center gap-2 text-sm">
        {person.gender && (
          <>
            <dt className="sr-only">Giới tính</dt>
            <dd>
              <Badge variant="secondary">{GENDER_LABEL[person.gender]}</Badge>
            </dd>
          </>
        )}
        {person.dateOfBirth && (
          <>
            <dt className="sr-only">Ngày sinh</dt>
            <dd className="text-muted-foreground">{formatDate(person.dateOfBirth)}</dd>
          </>
        )}
        <dt className="sr-only">Version</dt>
        <dd className="text-muted-foreground" title="Số lần đã sửa, tính cả lần tạo">
          v{person.version}
        </dd>
      </dl>
    </header>
  )
}

/** Tab "Nơi ở": mọi nơi người này đã và đang ở, mới nhất trước. */
function PersonPlacesTab({ ws, person }: { ws: string; person: PersonDetail }) {
  const stays = useOccupanciesOfPerson(ws, person.id)
  const [adding, setAdding] = useState(false)
  return (
    <div className="flex flex-col gap-3">
      <div className="flex justify-end">
        <Button variant="outline" onClick={() => setAdding(true)}>
          <MapPinPlusIcon aria-hidden="true" />
          Thêm nơi ở
        </Button>
      </div>
      <OccupancyTimelineCard ws={ws} owner={{ personId: person.id }} />
      <OccupancyList
        ws={ws}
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
    </div>
  )
}
