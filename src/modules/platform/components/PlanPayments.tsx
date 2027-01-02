import { useState } from 'react'
import { Switch } from '@/components/ui/Switch'
import { PAYMENT_METHOD_LABEL } from '@/modules/orders/utils/orders.utils'
import type { Plan } from '@/modules/platform/types/platform.types'

export function PlanPayments({ plan }: { plan?: Plan }) {
  const methods = ['cash', 'transfer', 'card', 'ewallet'] as const
  const [enabled, setEnabled] = useState<Plan['paymentMethods']>(plan?.paymentMethods ?? [...methods])

  return (
    <fieldset className="space-y-2">
      <legend className="text-xs font-semibold text-slate-700">Phương thức thanh toán</legend>
      <div className="grid gap-2 sm:grid-cols-2">
        {methods.map((method) => {
          const checked = enabled.includes(method)
          return (
            <div key={method} className="flex items-center justify-between gap-2 rounded-lg border border-slate-100 px-3 py-2.5 text-sm">
              {PAYMENT_METHOD_LABEL[method]}
              {checked && <input type="hidden" name="paymentMethods" value={method} />}
              <Switch label={PAYMENT_METHOD_LABEL[method]} checked={checked} disabled={checked && enabled.length === 1}
                onChange={(on) => setEnabled(on ? [...enabled, method] : enabled.filter((item) => item !== method))} />
            </div>
          )
        })}
      </div>
      <p className="text-xs text-slate-500">Giữ ít nhất một phương thức. Áp dụng cho đơn mới của mọi công ty dùng gói này.</p>
    </fieldset>
  )
}
