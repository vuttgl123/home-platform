import { expect, test } from 'vitest'

import { qrHref, readLabel } from './qr'

const origin = 'https://example.test'

test('recognizes a printed tag without using the manually selected kind', () => {
  const link = qrHref('7', { kind: 'ITEM', code: 'ĐD-018' }, origin)
  expect(readLabel(link, '7', 'PLACE', origin)).toEqual({ kind: 'ITEM', code: 'ĐD-018' })
  expect(readLabel(' P-201 ', '7', 'PLACE', origin)).toEqual({ kind: 'PLACE', code: 'P-201' })
})

test('rejects other workspaces and unrelated links', () => {
  expect(() => readLabel(qrHref('9', { kind: 'PLACE', code: 'P-305' }, origin), '7', 'PLACE', origin)).toThrow()
  expect(() => readLabel('https://outside.test/w/7/inventories/scan?kind=ITEM&code=X', '7', 'ITEM', origin)).toThrow()
})
