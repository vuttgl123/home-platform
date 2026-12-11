import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import { delay, http, HttpResponse } from 'msw'
import type { ReactNode } from 'react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'

import { setCurrentUser } from '@/api'
import { server } from '@/test/server'

import { useCapacityCheck } from './queries'

beforeEach(() => vi.useFakeTimers({ shouldAdvanceTime: true }))
afterEach(() => vi.useRealTimers())

test('idleFormDoesNotKeepRerendering', async () => {
  server.use(http.get('/api/registry/places/:id/capacity-check', () => HttpResponse.json({ capacity: 2, peak: 0 })))
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>
  let renders = 0
  // Form truyền một object khoảng ngày mới mỗi lần render, như OccupancyFormDialog.
  renderHook(
    () => {
      renders += 1
      return useCapacityCheck('7', '301', { startDate: '2026-12-01', endDate: undefined })
    },
    { wrapper },
  )
  await act(async () => {
    await vi.advanceTimersByTimeAsync(1000)
  })
  const settled = renders
  await act(async () => {
    await vi.advanceTimersByTimeAsync(3000)
  })
  expect(renders).toBe(settled)
})

test('keepsTheLastAnswerForThePlaceWhileTheNextLoads', async () => {
  setCurrentUser('42')
  server.use(
    http.get('/api/registry/places/:id/capacity-check', async ({ params, request }) => {
      const end = new URL(request.url).searchParams.get('endDate')
      if (end === '2026-12-25' || params.id === '302') await delay(5000)
      return HttpResponse.json({ capacity: 2, peak: params.id === '302' ? 0 : 1 })
    }),
  )
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>
  const { result, rerender } = renderHook(
    ({ placeId, endDate }: { placeId: string; endDate: string }) => useCapacityCheck('7', placeId, { startDate: '2026-12-15', endDate }),
    { wrapper, initialProps: { placeId: '301', endDate: '2026-12-20' } },
  )
  await act(async () => {
    await vi.advanceTimersByTimeAsync(400)
  })
  await waitFor(() => expect(result.current.data?.peak).toBe(1))

  // Đổi ngày cuối: câu trả lời cũ của cùng chỗ vẫn hiện trong lúc chờ, để phần sức chứa không chớp tắt.
  rerender({ placeId: '301', endDate: '2026-12-25' })
  await act(async () => {
    await vi.advanceTimersByTimeAsync(400)
  })
  expect(result.current.isFetching).toBe(true)
  expect(result.current.data?.peak).toBe(1)

  // Đổi sang chỗ khác: không mượn câu trả lời của chỗ trước.
  rerender({ placeId: '302', endDate: '2026-12-25' })
  expect(result.current.data).toBeUndefined()
})
