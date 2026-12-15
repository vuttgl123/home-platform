import { screen, waitFor, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { expect, test } from 'vitest'

import { mockShell } from '@/test/handlers'
import { renderApp } from '@/test/render'
import { server } from '@/test/server'

test('reviewing room 305 shows Linh before Hoa and distinguishes an offer from a booking', async () => {
  mockShell()
  const criteria = { startsOn: '2026-12-21', endsOn: '2026-12-23', channel: 'PHONE', reviewAt: '2026-12-21T06:00:00Z' }
  const linh = { id: '81', personId: '91', personName: 'Linh', ownerId: '72', ownerName: 'Mai', criteria, status: 'OFFERED', version: 2 }
  const hoa = { ...linh, id: '82', personId: '92', personName: 'Hòa', status: 'WAITING', version: 1 }
  const offer = { id: '83', placeId: '305', placeName: 'Phòng 305', startsOn: criteria.startsOn, endsOn: criteria.endsOn,
    offeredAt: '2026-12-21T04:00:00Z', deadlineAt: '2099-12-21T05:00:00Z', outcome: 'OPEN', channel: 'PHONE' }
  const requests: string[] = []
  server.use(
    http.get('/api/registry/places/305', () => HttpResponse.json({ id: '305', name: 'Phòng 305', placeTypeId: '4' })),
    http.get('/api/registry/stay-waitlist', ({ request }) => {
      const params = new URL(request.url).searchParams
      requests.push(`${params.get('roomId')}:${params.get('due')}`)
      return HttpResponse.json({ items: [
        { need: linh, activeOffer: offer, roomAvailability: 'READY' }, { need: hoa, roomAvailability: 'OTHER_OFFER' },
      ] })
    }),
    http.get('/api/registry/stay-waitlist/81', () => HttpResponse.json({ entry: { need: linh, activeOffer: offer }, offers: [offer], events: [] })),
  )
  const { user } = renderApp({ route: '/w/7/stay-waitlist?room=305', userId: '42' })
  const main = within(await screen.findByRole('main'))
  expect(await main.findByRole('link', { name: 'Linh' })).toBeInTheDocument()
  expect(main.getAllByRole('link').filter((node) => ['Linh', 'Hòa'].includes(node.textContent ?? '')).map((node) => node.textContent))
    .toEqual(['Linh', 'Hòa'])
  expect(main.getByText('Đã có đề nghị cho suất còn lại')).toBeInTheDocument()
  expect(requests).toContain('305:false')
  await user.click(main.getByRole('checkbox', { name: 'Đến hạn liên hệ hoặc phản hồi' }))
  await waitFor(() => expect(requests).toContain('305:true'))
  await user.click(await main.findByRole('link', { name: 'Linh' }))
  expect(await screen.findByRole('heading', { name: 'Nhu cầu chờ của Linh' }, { timeout: 6000 })).toBeInTheDocument()
  expect(screen.getByText('Đang chờ phản hồi')).toBeInTheDocument()
  expect(screen.queryByRole('link', { name: 'Mở lượt cư trú đã xếp' })).not.toBeInTheDocument()
}, 10_000)
