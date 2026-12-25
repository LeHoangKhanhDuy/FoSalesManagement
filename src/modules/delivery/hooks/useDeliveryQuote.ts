import { useEffect, useState } from 'react'
import { errorMessage } from '@/lib/http'
import { deliveryService } from '@/modules/delivery/services/delivery.service'
import type { Setup } from '@/modules/delivery/types/delivery.types'
import { ordersService } from '@/modules/orders/services/orders.service'
import type { QuoteItem } from '@/modules/orders/types/orders.types'

function useEstimate<T>(key: string, delay: number, request: (signal: AbortSignal) => Promise<T>) {
  const [result, setResult] = useState<{ key: string; data?: T; error?: string }>()
  const [retry, setRetry] = useState(0)
  const reload = () => {
    setResult(undefined)
    setRetry((n) => n + 1)
  }
  useEffect(() => {
    if (!key) {
      setResult(undefined)
      return
    }
    const controller = new AbortController()
    const timer = setTimeout(() => {
      request(controller.signal)
        .then((data) => {
          if (!controller.signal.aborted) setResult({ key, data })
        })
        .catch((err) => {
          if (!controller.signal.aborted) setResult({ key, error: errorMessage(err) })
        })
    }, delay)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [key, retry, delay])
  const current = result?.key === key ? result : undefined
  return { data: current?.data, error: current?.error, loading: !!key && !current, reload }
}
export function useDeliveryQuote(setup: Setup | null, address: string, items: QuoteItem[]) {
  const text = address.trim()
  const ready = setup?.configured && setup.rate && setup.store.address && text.length >= 5
  const route = useEstimate(ready ? JSON.stringify([text, setup.rate, setup.store.address]) : '', 900, (signal) => deliveryService.quote(text, signal))
  const cart = useEstimate(setup && items.length && items.every((i) => i.quantity > 0) ? JSON.stringify(items) : '', 250, () => ordersService.quote({ items }))
  const expires = route.data?.expires
  useEffect(() => {
    if (!expires) return
    const timer = setTimeout(route.reload, Math.max(60000, expires - Date.now()))
    return () => clearTimeout(timer)
  }, [expires])
  return { route, cart }
}
