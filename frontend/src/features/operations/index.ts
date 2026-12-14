export { ShiftPage } from './ShiftPage'
export { PlaceTimeline } from './PlaceTimeline'

export async function loadHandoverSchedule() {
  return { Component: (await import('./HandoverSchedulePage')).HandoverSchedulePage }
}

export async function loadShiftPrintPage() {
  return { Component: (await import('./ShiftPrintPage')).ShiftPrintPage }
}
