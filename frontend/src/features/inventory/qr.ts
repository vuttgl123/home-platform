import type { Label, LabelKind } from './api'

export function qrHref(ws: string, label: Pick<Label, 'kind' | 'code'>, origin = window.location.origin): string {
  const url = new URL(`/w/${ws}/inventories/scan`, origin)
  url.search = new URLSearchParams({ kind: label.kind, code: label.code }).toString()
  return url.toString()
}

export function readLabel(value: string, ws: string, manualKind: LabelKind, origin = window.location.origin): { kind: LabelKind; code: string } {
  const text = value.trim()
  if (/^[a-z\d+.-]+:\/\//i.test(text)) {
    const url = new URL(text)
    const kind = url.searchParams.get('kind')
    const code = url.searchParams.get('code')
    if (url.origin !== origin || url.pathname !== `/w/${ws}/inventories/scan` || (kind !== 'ITEM' && kind !== 'PLACE') || !code || code.length > 50) {
      throw new Error('Tem không thuộc không gian này hoặc không đúng định dạng.')
    }
    return { kind, code }
  }
  if (!text || text.length > 50) throw new Error('Nhập mã hiện hành hoặc quét tem.')
  return { kind: manualKind, code: text }
}
