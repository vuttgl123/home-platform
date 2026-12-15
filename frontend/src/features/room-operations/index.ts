export { PersonField, RoomField } from './fields'
export { formData, localInputTime } from './values'
export { useReports } from './api'
export const loadRoomOperations = async () => ({ Component: (await import('./RoomOperationsPages')).RoomOperationsPage })
export const loadResidentReport = async () => ({ Component: (await import('./RoomOperationsPages')).ResidentReportPage })
export const loadRoomSuspension = async () => ({ Component: (await import('./RoomOperationsPages')).RoomSuspensionPage })
