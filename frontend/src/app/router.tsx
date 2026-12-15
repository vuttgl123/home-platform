import type { RouteObject } from 'react-router'

import { ActivityPage, TrashPage } from '@/features/activity'
import { CatalogPage } from '@/features/catalog'
import { CostsPage } from '@/features/costs'
import { InventoryDetailPage, InventoryListPage, LabelsPage, ScanPage } from '@/features/inventory'
import { ItemPage, ItemsPage, PersonItemsTab, PlaceItemsTab, type ItemTabSlots } from '@/features/items'
import { loadHandoverSchedule, loadShiftPrintPage, PlaceTimeline, ShiftPage } from '@/features/operations'
import { MaintenanceTab } from '@/features/maintenance'
import { PeoplePage, PersonPage, PlaceOccupantsTab, useCapacityCheck, type PersonTabSlots, type PlanStaySlot } from '@/features/people'
import { PersonOwnershipsTab, PlaceOwnersTab } from '@/features/ownership'
import { PlacePage, PlacesPage, remainingCapacityText, type PlaceDetail, type PlacePrepSlots, type PlaceTabSlots } from '@/features/places'
import { PlacePrintPage } from '@/features/print'
import { loadResidentReport, loadRoomOperations, loadRoomSuspension } from '@/features/room-operations'
import { ImportPage } from '@/features/imports'
import { HandoverPrintPage, PlanStayButton, PrepFlagButton, PrepPanel, RoomChecklistTemplateButton, StayPage } from '@/features/stays'
import { loadWaitingList, loadWaitingNeed } from '@/features/stay-waitlist'
import { TodosPage } from '@/features/todos'
import { VacanciesPage } from '@/features/vacancies'
import { WorkDetailPage, WorkPage } from '@/features/work'
import { todayInBusinessZone } from '@/lib/dates'

import { AppLayout } from './layout/AppLayout'
import { PersonPhotosTab } from './photos/PersonPhotosTab'
import { PlacePhotosTab } from './photos/PlacePhotosTab'
import { NotFoundPage } from './layout/NotFoundPage'
import { StartPage } from './layout/StartPage'
import { WorkspaceHomePage } from './layout/WorkspaceHomePage'
import { RequireUser } from './session/RequireUser'
import { RequireWorkspace } from './session/RequireWorkspace'

/** Các tab của trang địa điểm thuộc nghiệp vụ khác; trang địa điểm không nhập các feature đó. */
const placeTabs: PlaceTabSlots = {
  owners: (ws, place) => <PlaceOwnersTab ws={ws} place={place} />,
  people: (ws, place) => (
    <PlaceOccupantsTab ws={ws} place={place} planStay={<PlanStayButton ws={ws} place={{ id: place.id, name: place.name }} />} />
  ),
  items: (ws, place) => <PlaceItemsTab ws={ws} place={place} />,
  photos: (ws, place) => <PlacePhotosTab ws={ws} place={place} />,
  operations: (ws, place) => <PlaceTimeline ws={ws} placeId={place.id} />,
}

/** Phần "Cần chuẩn bị" của trang địa điểm (nghiệp vụ lượt). */
const placePrep: PlacePrepSlots = {
  action: (ws, place) => <PrepFlagButton ws={ws} place={{ id: place.id, name: place.name }} />,
  panel: (ws, place) => <PlaceReadiness ws={ws} place={place} />,
}

function PlaceReadiness({ ws, place }: { ws: string; place: PlaceDetail }) {
  const today = todayInBusinessZone()
  const capacity = place.capacity
  const planned = useCapacityCheck(ws, capacity == null ? null : place.id, { startDate: today, endDate: today })
  const projected = planned.data
  const afterBookings = capacity == null ? remainingCapacityText(null) : projected
    ? remainingCapacityText(projected.capacity == null ? null : projected.capacity - projected.peak)
    : planned.isError ? 'Chưa tải được' : 'Đang tải…'
  return <PrepPanel ws={ws} placeId={place.id} templateAction={<RoomChecklistTemplateButton ws={ws} typeId={place.placeTypeId} />}
    availability={[
      { label: 'Theo số người đang ở', detail: remainingCapacityText(capacity == null ? null : capacity - place.occupantCount) },
      { label: 'Sau khi tính lịch hôm nay', detail: afterBookings },
    ]} />
}

/** Các tab của trang một người thuộc nghiệp vụ khác; trang người không nhập các feature đó. */
const personTabs: PersonTabSlots = {
  ownerships: (ws, person) => <PersonOwnershipsTab ws={ws} person={person} />,
  items: (ws, person) => <PersonItemsTab ws={ws} person={person} />,
  photos: (ws, person) => <PersonPhotosTab ws={ws} person={person} />,
}

/** Nút "Xếp chỗ" trên tab nơi ở của một người (nghiệp vụ lượt). */
const planStayForPerson: PlanStaySlot = (ws, person) => <PlanStayButton ws={ws} person={{ id: person.id, fullName: person.fullName }} />

/** Các tab của trang món đồ thuộc nghiệp vụ khác. */
const itemTabs: ItemTabSlots = {
  maintenance: (ws, item) => <MaintenanceTab ws={ws} item={item} />,
}

/**
 * Cây route của ứng dụng (spec mục 6). Không gian đang chọn nằm trên URL, nên chép đường dẫn
 * gửi người khác vẫn mở đúng chỗ.
 */
export const routes: RouteObject[] = [
  { path: '/', element: <StartPage /> },
  {
    path: '/w/:workspaceId',
    element: <RequireUser />,
    children: [
      {
        element: <RequireWorkspace />,
        children: [
          // Trang in đứng riêng: không có thanh bên, cây địa điểm.
          { path: 'places/:placeId/print', element: <PlacePrintPage /> },
          { path: 'stays/:occupancyId/handovers/:handoverId/print/:version', element: <HandoverPrintPage /> },
          { path: 'work/shift/:id/print', lazy: loadShiftPrintPage },
          {
            element: <AppLayout />,
            children: [
              { index: true, element: <WorkspaceHomePage /> },
              { path: 'places', element: <PlacesPage /> },
              { path: 'places/:placeId', element: <PlacePage tabs={placeTabs} prep={placePrep} /> },
              { path: 'todos', element: <TodosPage /> },
              { path: 'work', element: <WorkPage /> },
              { path: 'work/shift', element: <ShiftPage /> },
              { path: 'work/:id', element: <WorkDetailPage /> },
              { path: 'people', element: <PeoplePage /> },
              { path: 'people/:personId', element: <PersonPage tabs={personTabs} planStay={planStayForPerson} /> },
              { path: 'stays/calendar', lazy: loadHandoverSchedule },
              { path: 'stays/:occupancyId', element: <StayPage /> },
              { path: 'room-operations', lazy: loadRoomOperations },
              { path: 'room-operations/reports/:id', lazy: loadResidentReport },
              { path: 'room-operations/suspensions/:id', lazy: loadRoomSuspension },
              { path: 'stay-waitlist', lazy: loadWaitingList },
              { path: 'stay-waitlist/:id', lazy: loadWaitingNeed },
              { path: 'vacancies', element: <VacanciesPage /> },
              { path: 'items', element: <ItemsPage /> },
              { path: 'items/:itemId', element: <ItemPage tabs={itemTabs} /> },
              { path: 'costs', element: <CostsPage /> },
              { path: 'inventories', element: <InventoryListPage /> },
              { path: 'inventories/labels', element: <LabelsPage /> },
              { path: 'inventories/scan', element: <ScanPage /> },
              { path: 'inventories/:id', element: <InventoryDetailPage /> },
              { path: 'catalog', element: <CatalogPage /> },
              { path: 'import', element: <ImportPage /> },
              { path: 'activity', element: <ActivityPage /> },
              { path: 'trash', element: <TrashPage /> },
              { path: '*', element: <NotFoundPage /> },
            ],
          },
        ],
      },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
]
