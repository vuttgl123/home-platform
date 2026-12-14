import { useCallback, useEffect, useRef, useState } from 'react'

import { ApiError } from '@/api'

import { getInventory, recordObservation, type InventoryView, type ObservationInput } from './api'

type QueuedInput = Omit<ObservationInput, 'version'> & { requestId: string; observedAt: string }
export type PendingObservation = { body: QueuedInput; label: string; problem?: string }

function read(key: string | null): PendingObservation[] {
  try {
    const data: unknown = key && JSON.parse(localStorage.getItem(key) ?? 'null')
    return Array.isArray(data) ? data : []
  } catch { return [] }
}

export function latest(view: InventoryView, body: QueuedInput) {
  const replaced = new Set(view.observations.map((entry) => entry.previousId).filter(Boolean))
  if (!body.itemId) return view.observations.find((entry) => entry.id === body.previousId && !replaced.has(entry.id))
  return view.observations.findLast((entry) => entry.placeId === body.placeId && entry.itemId === body.itemId && !replaced.has(entry.id))
}

export function useObservationQueue(ws: string, inventory: string, userId: string | null, onUpdated: (view: InventoryView) => void) {
  const key = userId ? `hp.inventory-queue.v1.${userId}.${ws}.${inventory}` : null
  const [pending, setPending] = useState(() => read(key))
  const [online, setOnline] = useState(() => navigator.onLine)
  const [sending, setSending] = useState(false)
  const [notice, setNotice] = useState('')
  const running = useRef(false)

  const write = useCallback((change: (items: PendingObservation[]) => PendingObservation[]) => {
    if (!key) return false
    try {
      const next = change(read(key))
      if (next.length) localStorage.setItem(key, JSON.stringify(next))
      else localStorage.removeItem(key)
      setPending(next)
      return true
    } catch { return false }
  }, [key])

  const sync = useCallback(async () => {
    if (!key || !navigator.onLine || running.current || !read(key).some((entry) => !entry.problem)) return
    const send = async () => {
      running.current = true
      setSending(true)
      setNotice('')
      try {
        let view = await getInventory(ws, inventory)
        let sent = 0
        for (const { body } of read(key).filter((entry) => !entry.problem)) {
          if (!view.observations.some((row) => row.requestId === body.requestId)) {
            const expected = latest(view, body)?.id
            let problem = view.inventory.status === 'CONFIRMED' ? 'Đợt kiểm đã xác nhận.'
              : expected !== body.previousId ? 'Quan sát trên máy chủ đã thay đổi.' : ''
            if (!problem) {
              try {
                view = await recordObservation(ws, inventory, { ...body, version: view.inventory.version, requireUnchanged: true })
              } catch (error) {
                if (!(error instanceof ApiError) || error.status === 0 || error.status >= 500 || error.isBusy || error.isVersionConflict) throw error
                problem = error.code === 'OBSERVATION_CHANGED' ? 'Quan sát trên máy chủ đã thay đổi.' : error.detail
              }
            }
            if (problem) {
              if (!write((entries) => entries.map((entry) => entry.body.requestId === body.requestId ? { ...entry, problem } : entry))) throw new Error()
              continue
            }
          }
          if (!write((entries) => entries.filter((entry) => entry.body.requestId !== body.requestId))) throw new Error()
          sent++
        }
        onUpdated(view)
        if (sent) setNotice(`Đã đồng bộ ${sent} quan sát.`)
      } catch {
        setNotice('Tạm dừng đồng bộ. Các quan sát còn lại vẫn trong hàng chờ.')
      } finally {
        running.current = false
        setSending(false)
      }
    }
    if (navigator.locks) await navigator.locks.request(key, { ifAvailable: true }, async (lock) => { if (lock) await send() })
    else await send()
  }, [inventory, key, onUpdated, write, ws])

  useEffect(() => {
    const reconnect = () => { setOnline(true); void sync() }
    const disconnect = () => setOnline(false)
    const storage = (event: StorageEvent) => { if (event.key === key || event.key == null) setPending(read(key)) }
    window.addEventListener('online', reconnect)
    window.addEventListener('offline', disconnect)
    window.addEventListener('storage', storage)
    if (navigator.onLine) void sync()
    return () => {
      window.removeEventListener('online', reconnect)
      window.removeEventListener('offline', disconnect)
      window.removeEventListener('storage', storage)
    }
  }, [key, sync])

  function enqueue(body: QueuedInput, label: string) {
    return write((entries) => entries.some((entry) => entry.body.requestId === body.requestId) ? entries : [...entries, { body, label }])
  }

  function discard(id: string) {
    return write((entries) => entries.filter((entry) => entry.body.requestId !== id))
  }

  function retry(id: string, previousId: string | undefined) {
    if (write((entries) => entries.map((entry) => entry.body.requestId === id ? { ...entry, body: { ...entry.body, previousId }, problem: undefined } : entry))) void sync()
  }

  return { pending, online, sending, notice, enqueue, sync, retry, discard }
}
