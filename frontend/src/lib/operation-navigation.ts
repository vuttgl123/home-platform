import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router'

export function operationReturn(path: string, search: string, anchor: string) {
  return { operationFrom: `${path}${search}#${anchor}` }
}

export function useOperationReturn(workspace: string, fallback: string) {
  const { state } = useLocation()
  const value: unknown = state?.operationFrom
  if (typeof value !== 'string') return { href: fallback, shift: false }
  const path = value.split(/[?#]/, 1)[0]
  const root = `/w/${workspace}/work`
  const shift = path === `${root}/shift`
  return { href: shift || path === root ? value : fallback, shift }
}

export function useScheduleReturn(workspace: string) {
  const { state } = useLocation()
  const value: unknown = state?.operationFrom
  const path = `/w/${workspace}/stays/calendar`
  return typeof value === 'string' && value.split(/[?#]/, 1)[0] === path ? value : undefined
}

export function useOperationAnchor(rows: readonly unknown[]) {
  const { hash, key } = useLocation()
  const followed = useRef<string | undefined>(undefined)
  useEffect(() => {
    if (!hash || !rows.length || followed.current === key) return
    const target = document.getElementById(hash.slice(1))
    if (target) {
      followed.current = key
      target.scrollIntoView({ block: 'nearest' })
      target.querySelector<HTMLElement>('a[href], button:not(:disabled)')?.focus({ preventScroll: true })
    }
  }, [hash, key, rows])
}
