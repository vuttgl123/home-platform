import { expect, test } from 'vitest'

import { formatMoney, formatMoneyShort, groupDigits, parseMoneyText, perUnit } from './money'

test('formatMoneyGroupsByThreeAndNeverBreaksTheLine', () => {
  expect(formatMoney('1250000')).toBe('1.250.000 ₫')
  expect(formatMoney(950)).toBe('950 ₫')
  expect(formatMoney('0')).toBe('0 ₫')
  // Tổng lớn hơn số nguyên an toàn của JavaScript vẫn đúng tới từng đồng.
  expect(formatMoney('99999999999999999')).toBe('99.999.999.999.999.999 ₫')
})

test('groupDigits', () => {
  expect(groupDigits('1250000')).toBe('1.250.000')
  expect(groupDigits('100')).toBe('100')
})

test('formatMoneyShortForAxes', () => {
  expect(formatMoneyShort(0)).toBe('0')
  expect(formatMoneyShort(500)).toBe('500')
  expect(formatMoneyShort(950_000)).toBe('950 N')
  expect(formatMoneyShort(1_250_000)).toBe('1,25 tr')
  expect(formatMoneyShort(2_500_000_000)).toBe('2,5 tỷ')
  // Làm tròn không được ra "1.000 N" hay "1.000 tr".
  expect(formatMoneyShort(999_999)).toBe('1 tr')
})

test('parseMoneyTextReadsWholeDong', () => {
  for (const text of ['1250000', '1.250.000', '1,250,000', '1 250 000', ' 1.250.000 ', '01250000']) {
    expect(parseMoneyText(text), text).toBe('1250000')
  }
  expect(parseMoneyText('0')).toBe('0')
  expect(parseMoneyText('999.999.999.999')).toBe('999999999999')
  expect(parseMoneyText('')).toBeNull()
  expect(parseMoneyText('  ')).toBeNull()
})

test('parseMoneyTextRefusesWhatItWouldHaveToGuess', () => {
  for (const text of ['1,5', '12.50', '1.25.000', '1.250,000', '-5', 'một triệu', '1.250.000 đ', '1.000.000.000.000']) {
    expect(parseMoneyText(text), text).toBeUndefined()
  }
})

test('perUnitRoundsToTheDong', () => {
  expect(perUnit('1200000', 3)).toBe('400000')
  expect(perUnit('1000000', 3)).toBe('333333')
  expect(perUnit('2000000', 3)).toBe('666667')
})
