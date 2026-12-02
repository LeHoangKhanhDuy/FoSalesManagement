import { useCallback, useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import { errorMessage, HttpError } from '@/lib/http'
import { ordersService } from '@/modules/orders/services/orders.service'
import type { OrderDetail, OrderSummary } from '@/modules/orders/types/orders.types'

export function useOrderDetail() {
  const [summary, setSummary] = useState<OrderSummary | null>(null)
  const [order, setOrder] = useState<OrderDetail | null>(null)
  const [error, setError] = useState<string>()
  const [pending, setPending] = useState<'detail' | 'lookup' | null>(null)
  const active = useRef<AbortController | null>(null)
  useEffect(() => () => active.current?.abort(), [])

  const load = useCallback(async (target: OrderSummary | string) => {
    const code = typeof target === 'string' ? target.trim() : undefined
    if (code === '') return
    active.current?.abort()
    const request = new AbortController()
    active.current = request
    setSummary(typeof target === 'string' ? null : target)
    setOrder(null)
    setError(undefined)
    setPending(typeof target === 'string' ? 'lookup' : 'detail')
    try {
      const result = typeof target === 'string'
        ? await ordersService.lookup(target, request.signal)
        : await ordersService.get(target.id, request.signal)
      if (request.signal.aborted) return
      setOrder(result)
      setSummary(result)
    } catch (e) {
      if (request.signal.aborted) return
      if (typeof target === 'string') {
        toast.error(e instanceof HttpError && e.status === 404 ? `Không tìm thấy đơn hàng có mã ${code}` : errorMessage(e))
      } else {
        setError(errorMessage(e, 'Không tải được chi tiết đơn hàng'))
      }
    } finally {
      if (!request.signal.aborted) setPending(null)
    }
  }, [])

  const close = () => {
    active.current?.abort()
    setSummary(null)
    setOrder(null)
    setPending(null)
    setError(undefined)
  }
  const reload = useCallback(() => { if (summary) void load(summary) }, [load, summary])
  return { summary, order, error, loading: pending === 'detail', lookingUp: pending === 'lookup', open: load, reload, close }
}
