import { useSyncExternalStore } from 'react'

const MOBILE_BREAKPOINT = 768

function subscribe(onChange: () => void): () => void {
  const query = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

/** Màn hình hẹp hơn mốc `md`. Đúng ngay ở lần dựng đầu: khổ điện thoại không nháy qua bản máy tính. */
export function useIsMobile(): boolean {
  return useSyncExternalStore(subscribe, () => window.innerWidth < MOBILE_BREAKPOINT)
}
