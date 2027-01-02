import { usePlan } from '@/hooks/usePlan'
import { useEffect, useState } from 'react'
import { promotionsService } from '@/modules/promotions/services/promotions.service'
import type { Invoice, VoucherOption } from '@/modules/sales/types/sales.types'

interface Result {
  key: string
  options: VoucherOption[]
  error?: string
}

export function useVoucherOptions(invoice: Invoice) {
  const plan = usePlan()
  const [validating, setValidating] = useState(false)
  const [result, setResult] = useState<Result>()
  const [retry, setRetry] = useState(0)
  const payload = JSON.stringify({
    customerId: invoice.customer?.id,
    items: invoice.items.map(({ productId, quantity }) => ({ productId, quantity })),
  })
  const key = plan.allows('promotions') && invoice.items.length ? JSON.stringify([invoice.id, payload, invoice.items.map((i) => i.price), retry]) : ''

  useEffect(() => {
    if (!key) {
      setResult(undefined)
      return
    }
    let current = true
    const timer = window.setTimeout(async () => {
      try {
        const options = await promotionsService.availableVouchers(JSON.parse(payload))
        if (current) setResult({ key, options })
      } catch {
        if (current) setResult({ key, options: [], error: 'Không tải được ưu đãi' })
      }
    }, 300)
    return () => {
      current = false
      window.clearTimeout(timer)
    }
  }, [key, payload])

  const data = result?.key === key ? result : undefined
  const options = data?.options ?? []
  const automatic = options.find((option) => option.voucherMode === 'auto' && option.savings > 0)
  return {
    options,
    automatic,
    validating,
    setValidating,
    loading: Boolean(key && !data),
    error: data?.error,
    retry: () => setRetry((n) => n + 1),
  }
}
