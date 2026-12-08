import { describe, expect, test } from 'vitest'

import css from '../index.css?raw'

/**
 * Đọc token màu trong `index.css` rồi tính: chữ đủ tương phản, và các màu hợp nhau
 * (docs/superpowers/specs/2026-12-08-calm-colors-design.md).
 */
type Oklch = { l: number; c: number; h: number }
type Rgb = [number, number, number]

/** Token `oklch(...)` của khối mở đầu bằng `selector`; `var(--x)` lấy màu của `x`, màu có độ trong suốt thì bỏ qua. */
function tokens(selector: string): Record<string, Oklch> {
  const start = css.indexOf(`\n${selector} {`)
  const block = css.slice(start, css.indexOf('\n}', start))
  const raw = Object.fromEntries([...block.matchAll(/--([\w-]+):\s*([^;]+);/g)].map(([, name, value]) => [name, value.trim()]))
  const found: Record<string, Oklch> = {}
  for (const [name, value] of Object.entries(raw)) {
    const target = /^var\(--([\w-]+)\)$/.exec(value)
    const match = /^oklch\(([\d.]+) ([\d.]+) ([\d.]+)\)$/.exec(target ? (raw[target[1]] ?? '') : value)
    if (match) found[name] = { l: Number(match[1]), c: Number(match[2]), h: Number(match[3]) }
  }
  return found
}

function toRgb({ l, c, h }: Oklch): Rgb {
  const a = c * Math.cos((h * Math.PI) / 180)
  const b = c * Math.sin((h * Math.PI) / 180)
  const lms = [l + 0.3963377774 * a + 0.2158037573 * b, l - 0.1055613458 * a - 0.0638541728 * b, l - 0.0894841775 * a - 1.291485548 * b].map((x) => x ** 3)
  const linear = [
    4.0767416621 * lms[0] - 3.3077115913 * lms[1] + 0.2309699292 * lms[2],
    -1.2684380046 * lms[0] + 2.6097574011 * lms[1] - 0.3413193965 * lms[2],
    -0.0041960863 * lms[0] - 0.7034186147 * lms[1] + 1.707614701 * lms[2],
  ]
  return linear.map((x) => {
    const clipped = Math.min(1, Math.max(0, x))
    return clipped <= 0.0031308 ? 12.92 * clipped : 1.055 * clipped ** (1 / 2.4) - 0.055
  }) as Rgb
}

function contrast(a: Rgb, b: Rgb): number {
  const luminance = (rgb: Rgb) => {
    const [r, g, blue] = rgb.map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4))
    return 0.2126 * r + 0.7152 * g + 0.0722 * blue
  }
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (high + 0.05) / (low + 0.05)
}

/** `color` phủ lên `under` với độ đậm `alpha`, như `bg-success/12` trên một thẻ. */
const over = (color: Rgb, under: Rgb, alpha: number) => color.map((x, i) => x * alpha + under[i] * (1 - alpha)) as Rgb

const TONES = ['success', 'warning', 'danger', 'info', 'violet'] as const

describe.each([
  ['sáng', ':root', 0.1],
  ['tối', '.dark', 0.2],
])('chế độ %s', (_, selector, destructiveAlpha) => {
  const token = tokens(selector)
  const rgb = (name: string) => toRgb(token[name])

  test.each([
    ['foreground', 'background'],
    ['foreground', 'card'],
    ['foreground', 'muted'],
    ['muted-foreground', 'background'],
    ['muted-foreground', 'card'],
    ['muted-foreground', 'muted'],
    ['muted-foreground', 'sidebar'],
    ['muted-foreground', 'sidebar-accent'],
    ['sidebar-foreground', 'sidebar'],
    ['sidebar-accent-foreground', 'sidebar-accent'],
    ['primary-foreground', 'primary'],
    ['primary', 'background'],
    ['primary', 'card'],
    ['secondary-foreground', 'secondary'],
    ['accent-foreground', 'accent'],
    ['destructive', 'card'],
  ])('chữ %s đọc được trên %s', (text, surface) => {
    expect(contrast(rgb(text), rgb(surface))).toBeGreaterThanOrEqual(4.5)
  })

  test.each(TONES)('%s: chữ trên nền nhạt của nó, và phần tô trên thẻ', (tone) => {
    expect(contrast(rgb(`${tone}-foreground`), over(rgb(tone), rgb('card'), 0.18))).toBeGreaterThanOrEqual(4.5)
    expect(contrast(rgb(tone), rgb('card'))).toBeGreaterThanOrEqual(3)
  })

  test('nút xoá đọc được trên nền nhạt của nó', () => {
    expect(contrast(rgb('destructive'), over(rgb('destructive'), rgb('card'), destructiveAlpha))).toBeGreaterThanOrEqual(4.5)
  })

  test('số trắng trên chấm đỏ của chuông đọc được', () => {
    expect(contrast([1, 1, 1], rgb('danger'))).toBeGreaterThanOrEqual(4.5)
  })

  // Thanh bên khác hẳn nền trang thì mắt phải chỉnh lại mỗi lần liếc qua.
  test('thanh bên cùng độ sáng với nền trang', () => {
    expect(Math.abs(token.sidebar.l - token.background.l)).toBeLessThanOrEqual(0.04)
  })

  // Cùng độ đậm thì không màu nào lấn át màu khác trên nhãn và biểu đồ.
  test('màu ngữ nghĩa có độ đậm gần nhau', () => {
    const chroma = TONES.map((tone) => token[tone].c)
    expect(Math.max(...chroma)).toBeLessThanOrEqual(0.15)
    expect(Math.max(...chroma) - Math.min(...chroma)).toBeLessThanOrEqual(0.04)
  })

  // Người mù màu đỏ lục phân biệt hai màu này bằng độ sáng.
  test('xanh lá sáng hơn đỏ', () => {
    expect(token.success.l - token.danger.l).toBeGreaterThanOrEqual(0.1)
  })
})
