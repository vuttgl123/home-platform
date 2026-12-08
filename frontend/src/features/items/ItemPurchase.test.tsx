import { screen, waitFor, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { expect, test } from 'vitest'

import { costAmounts, mockCostBackend } from '@/test/costBackend'
import { placeType } from '@/test/fixtures'
import { mockShell } from '@/test/handlers'
import { mockItemBackend } from '@/test/itemBackend'
import { mockPlaceBackend } from '@/test/placeBackend'
import { renderApp } from '@/test/render'
import { server } from '@/test/server'

import type { CostAmounts } from '@/features/costs'
import type { ItemDetail } from './types'

function open(item: Partial<ItemDetail>, spent?: CostAmounts) {
  mockShell({ placeTypes: [placeType()] })
  mockPlaceBackend([{ id: '301', name: 'P301' }])
  server.use(http.get('/api/registry/item-categories', () => HttpResponse.json([])))
  mockItemBackend({ items: [{ id: '900', name: 'Ghế', ...item }] })
  const costs = mockCostBackend({ item: spent })
  return { costs, ...renderApp({ route: '/w/7/items/900', userId: '42' }) }
}

/** Các dòng "nhãn → giá trị" của khối Mua và chi phí. */
async function purchaseRows() {
  const card = within(await screen.findByRole('region', { name: 'Mua và chi phí' }))
  return Object.fromEntries(
    card.getAllByRole('term').map((term) => [term.textContent, term.nextElementSibling?.textContent?.replaceAll(' ', ' ')]),
  )
}

test('showsPriceDateShopAndPricePerUnit', async () => {
  open({ purchasePrice: '1200000', purchasedOn: '2026-02-05', purchasedFrom: 'Chợ Nhật Tảo', quantity: 3, unit: 'chiếc' })

  expect(await purchaseRows()).toMatchObject({
    'Giá mua': '1.200.000 ₫ (≈ 400.000 ₫/chiếc)',
    'Ngày mua': '05/02/2026',
    'Nơi mua': 'Chợ Nhật Tảo',
  })
})

/** Món được tặng (0 ₫) khác món chưa biết giá. */
test('zeroPriceIsNotBlank', async () => {
  open({ purchasePrice: '0', quantity: 3 })
  expect(await purchaseRows()).toMatchObject({ 'Giá mua': '0 ₫', 'Ngày mua': '—' })
})

test('blankPriceIsADash', async () => {
  open({ purchasePrice: null })
  expect(await purchaseRows()).toMatchObject({ 'Giá mua': '—' })
  await waitFor(async () => expect(await purchaseRows()).toMatchObject({ 'Đã chi': '—' }))
})

test('spentIsTheTotalSplitByKind', async () => {
  open({ purchasePrice: '1200000' }, costAmounts({ purchase: 1_200_000, repair: 300_000 }))

  await waitFor(async () =>
    expect(await purchaseRows()).toMatchObject({ 'Đã chi': '1.500.000 ₫ (Mua 1.200.000 ₫, Sửa chữa 300.000 ₫)' }),
  )
})

/** Chỉ có tiền mua thì dòng Giá mua đã nói rồi, không nhắc lại. */
test('onlyThePurchaseNeedsNoSplit', async () => {
  open({ purchasePrice: '1200000' }, costAmounts({ purchase: 1_200_000 }))
  await waitFor(async () => expect(await purchaseRows()).toMatchObject({ 'Đã chi': '1.200.000 ₫' }))
})

test('failedTotalIsNotShownAsNothingSpent', async () => {
  open({ purchasePrice: '1200000' })
  server.use(http.get('/api/registry/costs/items/:id', () => HttpResponse.json({ status: 404, detail: 'x' }, { status: 404 })))
  await waitFor(async () => expect(await purchaseRows()).toMatchObject({ 'Đã chi': 'Không tải được' }))
})

test('editingThePriceRefreshesSpent', async () => {
  const { user, costs } = open({ purchasePrice: '1200000' }, costAmounts({ purchase: 1_200_000 }))
  await waitFor(async () => expect(await purchaseRows()).toMatchObject({ 'Đã chi': '1.200.000 ₫' }))

  await user.click(screen.getByRole('button', { name: 'Sửa' }))
  const form = within(await screen.findByRole('dialog', { name: 'Sửa món đồ' }))
  const price = form.getByRole('textbox', { name: 'Giá mua (₫)' })
  await user.clear(price)
  await user.type(price, '900000')
  costs.answers.item = costAmounts({ purchase: 900_000 })
  await user.click(form.getByRole('button', { name: 'Lưu' }))

  await waitFor(async () => expect(await purchaseRows()).toMatchObject({ 'Giá mua': '900.000 ₫', 'Đã chi': '900.000 ₫' }))
})
