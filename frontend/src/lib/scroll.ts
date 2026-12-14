/** Cuộn tới phần tử, giữ đúng vị trí khi nội dung tải thêm, tới khi người dùng tự điều hướng. */
export function scrollAndFollow(id: string): () => void {
  const scroll = () => document.getElementById(id)?.scrollIntoView({ block: 'start' })
  scroll()
  if (typeof ResizeObserver === 'undefined') return () => {}
  const observer = new ResizeObserver(scroll)
  observer.observe(document.body)
  const events = ['wheel', 'touchstart', 'keydown'] as const
  const stop = () => {
    observer.disconnect()
    events.forEach((name) => window.removeEventListener(name, stop))
    window.clearTimeout(timer)
  }
  events.forEach((name) => window.addEventListener(name, stop, { passive: true }))
  const timer = window.setTimeout(stop, 3_000)
  return stop
}
