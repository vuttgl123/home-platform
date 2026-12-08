import { expect, test } from 'vitest'

import { periodRange, readCostFilter, writeCostFilter } from './costFilter'

const read = (query: string) => readCostFilter(new URLSearchParams(query))

test('emptyUrlIsTheLastTwelveMonthsByMonth', () => {
  expect(read('')).toEqual({ period: '12m', rootId: null, categoryId: null, tab: 'months' })
})

test('readsEveryFilter', () => {
  expect(read('period=2025&root=1&category=600&tab=places')).toEqual({ period: '2025', rootId: '1', categoryId: '600', tab: 'places' })
  expect(read('period=all&tab=items')).toMatchObject({ period: 'all', tab: 'items' })
})

test('strangeValuesAreIgnored', () => {
  expect(read('period=abc&root=x&category=-1&tab=x')).toEqual(read(''))
  expect(read('period=20255')).toEqual(read(''))
})

test('writingLeavesDefaultsOut', () => {
  expect(writeCostFilter(read('')).toString()).toBe('')
  const query = 'period=2025&root=1&category=600&tab=places'
  expect(writeCostFilter(read(query)).toString()).toBe(query)
})

test('twelveMonthsEndWithThisMonth', () => {
  expect(periodRange('12m', '2026-11-27')).toEqual({ unit: 'MONTH', from: '2025-12', to: '2026-11' })
  expect(periodRange('12m', '2026-12-31')).toEqual({ unit: 'MONTH', from: '2026-01', to: '2026-12' })
  expect(periodRange('12m', '2026-01-01')).toEqual({ unit: 'MONTH', from: '2025-02', to: '2026-01' })
})

test('aYearIsItsTwelveMonthsAndAllTimeHasNoEnds', () => {
  expect(periodRange('2025', '2026-11-27')).toEqual({ unit: 'MONTH', from: '2025-01', to: '2025-12' })
  expect(periodRange('all', '2026-11-27')).toEqual({ unit: 'YEAR' })
})
