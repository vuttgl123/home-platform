import { expect, test } from 'vitest'

const SOURCES = import.meta.glob<string>(['../**/*.{ts,tsx,css}', '!../**/*.test.{ts,tsx}', '!../api/schema/**'], {
  query: '?raw',
  import: 'default',
  eager: true,
})

const PALETTE =
  'slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose'
const PROPERTY = 'text|bg|border|ring|outline|fill|stroke|from|via|to|shadow|divide|decoration|accent|caret'

/** Mọi chỗ khớp `pattern`, dạng `đường/dẫn: đoạn khớp`, để lỗi chỉ thẳng chỗ cần sửa. */
function matches(pattern: RegExp): string[] {
  return Object.entries(SOURCES).flatMap(([path, source]) => [...source.matchAll(pattern)].map((match) => `${path}: ${match[0]}`))
}

test('findsTheSources', () => {
  expect(Object.keys(SOURCES).length).toBeGreaterThan(200)
})

// Màu cố định của Tailwind không đổi theo chế độ tối và không mang nghĩa: dùng token trong index.css
// (`text-warning-foreground`, `bg-success/12`) hoặc một `Tone`.
test('coloursComeFromTheTokens', () => {
  expect(matches(new RegExp(`\\b(?:${PROPERTY})-(?:${PALETTE})-\\d{2,3}\\b`, 'g'))).toEqual([])
})

// Mã màu viết thẳng trong class; màu của token nằm ở index.css, còn lớp phủ đen của hộp thoại ở components/ui.
test('classesDoNotCarryHexColours', () => {
  expect(matches(new RegExp(`\\b(?:${PROPERTY})-\\[#[0-9a-fA-F]{3,8}\\]`, 'g'))).toEqual([])
})
