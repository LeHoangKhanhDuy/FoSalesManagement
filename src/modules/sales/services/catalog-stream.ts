import { API_BASE_URL } from '@/lib/constants'

export function watchCatalog(refresh: () => void) {
  const url = new URL('/api/products/events', API_BASE_URL || window.location.origin)
  let source: EventSource | undefined
  let retry: number | undefined
  let delay = 2000

  function connect() {
    source?.close()
    window.clearTimeout(retry)
    source = new EventSource(url, { withCredentials: true })
    source.onmessage = () => {
      delay = 2000
      refresh()
    }
    source.onerror = () => {
      source?.close()
      // Normal API calls can refresh an expired access cookie before reconnecting.
      refresh()
      retry = window.setTimeout(connect, delay)
      delay = Math.min(delay * 2, 30000)
    }
  }

  connect()
  window.addEventListener('online', connect)
  return () => {
    window.removeEventListener('online', connect)
    window.clearTimeout(retry)
    source?.close()
  }
}
