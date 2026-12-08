import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'

import { ToneBadge } from './ToneBadge'
import type { Tone } from './tones'

const badge = (tone: Tone) => {
  render(<ToneBadge tone={tone}>{tone}</ToneBadge>)
  return screen.getByText(tone)
}

// Một cột đầy nhãn "Đang dùng" không được nổi hơn một nhãn "Hỏng".
test.each(['success', 'info', 'violet', 'neutral', 'primary'] as const)('%s chỉ mang màu ở chấm, nền trung tính', (tone) => {
  expect(badge(tone)).toHaveClass('bg-muted')
})

test.each(['warning', 'danger'] as const)('%s có nền màu vì cần chú ý', (tone) => {
  expect(badge(tone).className).toContain(`bg-${tone}/`)
})
