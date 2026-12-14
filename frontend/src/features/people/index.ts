export { OccupancyFormDialog } from './components/OccupancyFormDialog'
export { PersonFormDialog } from './components/PersonFormDialog'
export { PersonChoiceField } from './components/PersonChoiceField'
export { PersonHoverCard } from './components/PersonHoverCard'
export { PersonPicker } from './components/PersonPicker'
export { usePersonChoice } from './components/personChoice'
export type { PersonChoice, PersonChoiceState } from './components/personChoice'
export { PlaceOccupantsTab } from './components/PlaceOccupantsTab'
export { StayStageBadge, StayWarnings } from './components/StayBadges'
export {
  GENDER_LABEL,
  OCCUPANCY_STATUS_TONE,
  RELATION_LABEL,
  STAGE_LABEL,
  STAGE_TONE,
  STATUS_LABEL,
  WARNING_LABEL,
  WARNING_TONE,
  stayPath,
} from './labels'
export { PeoplePage } from './pages/PeoplePage'
export { PersonPage } from './pages/PersonPage'
export type { PersonTabSlots, PlanStaySlot } from './pages/PersonPage'
export {
  occupancyKeys,
  personKeys,
  refreshOccupancies,
  useCapacityCheck,
  useOccupanciesAtPlace,
  useOccupanciesOfPerson,
  usePerson,
  usePersonQuickFind,
  useRestorePerson,
  useSetPersonAvatar,
} from './queries'
export type {
  CapacityCheck,
  Occupancy,
  OccupancyStage,
  OccupancyStatus,
  PersonDetail,
  PersonSummary,
  Relation,
  StayWarning,
} from './types'
