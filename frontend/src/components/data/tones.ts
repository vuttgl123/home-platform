/**
 * Nghĩa màu của một nhãn, biểu tượng hay phần của biểu đồ (docs/superpowers/specs/2026-11-20-ui-refresh-design.md
 * mục 3.2). Bảng "trạng thái nào mang nghĩa nào" nằm cạnh bảng nhãn của từng feature (`*_TONE`).
 */
export type Tone = 'success' | 'warning' | 'danger' | 'info' | 'violet' | 'neutral' | 'primary'

/** Nền nhạt và chữ đậm cùng màu: nhãn, ô biểu tượng. */
export const TONE_CLASS: Record<Tone, string> = {
  success: 'bg-success/12 text-success-foreground',
  warning: 'bg-warning/16 text-warning-foreground',
  danger: 'bg-danger/12 text-danger-foreground',
  info: 'bg-info/12 text-info-foreground',
  violet: 'bg-violet/12 text-violet-foreground',
  neutral: 'bg-muted text-muted-foreground',
  primary: 'bg-primary/12 text-primary',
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
