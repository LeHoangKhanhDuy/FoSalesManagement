import { useCallback, useRef, useState } from 'react'
import { toast } from 'sonner'
import { errorMessage, HttpError } from '@/lib/http'
import { ordersService } from '@/modules/orders/services/orders.service'
import type { OrderAction, OrderActionInput, OrderDetail, OrderLine, OrderSummary } from '@/modules/orders/types/orders.types'

export interface OrderActionTarget {
  order: OrderSummary
  action: OrderAction
  returnableLines?: OrderLine[]
}

const SUCCESS: Record<OrderAction, (code: string) => string> = {
  cancel: (code) => `Đã hủy đơn ${code}`,
  refund: (code) => `Đã hoàn tiền đơn ${code}`,
}

export function useOrderActions(callbacks: { onDone: (orderId: string) => void }) {
  const handlers = useRef(callbacks)
  handlers.current = callbacks
  const [target, setTarget] = useState<OrderActionTarget | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const key = useRef('')

  const request = useCallback((order: OrderSummary, action: OrderAction) => {
    key.current = crypto.randomUUID()
    setTarget({ order, action })
  }, [])

  const requestReturn = (order: OrderDetail) => {
    key.current = crypto.randomUUID()
    setTarget({ order, action: 'refund', returnableLines: order.lines.filter((line) => line.quantity > line.returnedQty) })
  }

  const close = useCallback(() => {
    if (!submitting) setTarget(null)
  }, [submitting])

  const submit = async ({ reason, reference, refundMethod, lines }: OrderActionInput) => {
    if (!target || submitting) return
    const { order, action } = target
    setSubmitting(true)
    try {
      if (action === 'cancel') await ordersService.cancel(order.id, reason.trim(), key.current)
      else if (action === 'refund') {
        const payload = { reason: reason.trim(), refundMethod, refundReference: refundMethod === 'cash' ? undefined : reference.trim() || undefined }
        if (target.returnableLines) {
          if (!lines?.length) return
          await ordersService.returnItems(order.id, { ...payload, lines }, key.current)
        } else {
          await ordersService.refund(order.id, payload, key.current)
        }
      }
      toast.success(SUCCESS[action](order.code))
      setTarget(null)
      handlers.current.onDone(order.id)
    } catch (e) {
      if (e instanceof HttpError && e.status >= 400 && e.status < 500) key.current = crypto.randomUUID()
      if (e instanceof HttpError && (e.code === 'ORDER_INVALID_STATUS' || e.status === 404)) {
        setTarget(null)
        handlers.current.onDone(order.id)
      }
      toast.error(errorMessage(e, 'Thao tác thất bại, vui lòng thử lại'))
    } finally {
      setSubmitting(false)
    }
  }

  return { target, submitting, request, requestReturn, close, submit }
}
