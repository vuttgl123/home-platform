/**
 * Nghĩa màu của một nhãn, biểu tượng hay phần của biểu đồ
 * (docs/superpowers/specs/2026-12-08-calm-colors-design.md). Bảng "trạng thái nào mang nghĩa nào" nằm cạnh bảng nhãn của từng feature (`*_TONE`).
 */
export type Tone = 'success' | 'warning' | 'danger' | 'info' | 'violet' | 'neutral' | 'primary'

/** Nền nhạt và chữ đậm cùng màu: ô biểu tượng, nhãn cần chú ý. */
export const TONE_CLASS: Record<Tone, string> = {
  success: 'bg-success/12 text-success-foreground',
  warning: 'bg-warning/16 text-warning-foreground',
  danger: 'bg-danger/12 text-danger-foreground',
  info: 'bg-info/12 text-info-foreground',
  violet: 'bg-violet/12 text-violet-foreground',
  neutral: 'bg-muted text-muted-foreground',
  primary: 'bg-primary/12 text-primary',
}

/**
 * Nhãn trạng thái, hành động. Chỉ điều cần chú ý (`warning`, `danger`) có nền màu; điều bình thường nằm trên
 * nền trung tính và mang màu ở cái chấm, để một cột đầy "Đang dùng" không lấn át một dòng "Hỏng".
 */
export const TONE_BADGE: Record<Tone, { box: string; dot: string }> = {
  success: { box: 'bg-muted text-foreground', dot: 'bg-success' },
  warning: { box: TONE_CLASS.warning, dot: 'bg-warning' },
  danger: { box: TONE_CLASS.danger, dot: 'bg-danger' },
  info: { box: 'bg-muted text-foreground', dot: 'bg-info' },
  violet: { box: 'bg-muted text-foreground', dot: 'bg-violet' },
  neutral: { box: 'bg-muted text-muted-foreground', dot: 'bg-current opacity-60' },
  primary: { box: 'bg-muted text-foreground', dot: 'bg-current' },
}

/** Màu tô của cột, vành khuyên trong biểu đồ. */
export const TONE_FILL: Record<Tone, string> = {
  success: 'var(--success)',
  warning: 'var(--warning)',
  danger: 'var(--danger)',
  info: 'var(--info)',
  violet: 'var(--violet)',
  neutral: 'var(--muted-foreground)',
  primary: 'var(--primary)',
}
