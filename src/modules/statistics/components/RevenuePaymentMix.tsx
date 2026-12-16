import { useState } from 'react'
import { Wallet } from 'lucide-react'
import { FilterDropdown } from '@/components/ui/Dropdown'
import { PAYMENT_METHOD_LABEL } from '@/modules/orders/utils/orders.utils'
import { RevenuePanel } from '@/modules/statistics/components/RevenuePanel'
import type { RevenueReport } from '@/modules/statistics/services/statistics.service'
import { money } from '@/modules/statistics/utils/report'

type Method = RevenueReport['paymentMethods'][number]['method']
const colors = { cash: 'var(--color-primary-600)', transfer: '#38bdf8', card: '#fbbf24', ewallet: '#a78bfa' } satisfies Record<Method, string>
const methods = Object.keys(colors) as Method[]
const options = [{ value: 'all' as const, label: 'Tất cả phương thức' }, ...methods.map((method) => ({ value: method, label: PAYMENT_METHOD_LABEL[method] }))]
const percent = new Intl.NumberFormat('vi-VN', { style: 'percent', maximumFractionDigits: 1 })

export function RevenuePaymentMix({ rows }: { rows: RevenueReport['paymentMethods'] }) {
  const [selected, setSelected] = useState<Method | 'all'>('all')
  const amounts = new Map(rows.map(({ method, revenue }) => [method, revenue]))
  const total = rows.reduce((sum, row) => sum + row.revenue, 0)
  let offset = 0
  const slices = methods.map((method) => {
    const amount = amounts.get(method) ?? 0
    const share = total ? amount / total : 0
    const start = offset
    offset += share * 100
    const visible = selected === 'all' || selected === method
    const segment = `${visible ? colors[method] : '#e2e8f0'} ${start}% ${offset}%`
    return { method, amount, share, visible, segment }
  })
  const label = selected === 'all' ? 'Tất cả phương thức' : PAYMENT_METHOD_LABEL[selected]
  return (
    <RevenuePanel
      title="Cơ cấu doanh thu"
      action={<FilterDropdown icon={Wallet} title="Phương thức thanh toán" label={label} value={selected} options={options} onChange={setSelected} />}
    >
      <div className="flex flex-wrap items-center gap-4 py-2">
        <div
          aria-hidden="true"
          className="grid size-36 shrink-0 place-items-center rounded-full bg-slate-100"
          style={total ? { backgroundImage: `conic-gradient(${slices.map((row) => row.segment).join(',')})` } : undefined}
        >
          <div className="grid size-28 place-content-center rounded-full bg-white px-1 text-center">
            <strong className="text-sm">{money(selected === 'all' ? total : (amounts.get(selected) ?? 0))}</strong>
            <span className="text-[11px] text-slate-500">{selected === 'all' ? 'Tổng thanh toán' : label}</span>
          </div>
        </div>
        <ul className="min-w-32 flex-1 divide-y divide-slate-100">
          {slices
            .filter((row) => row.visible)
            .map(({ method, amount, share }) => (
              <li key={method} className="flex items-start gap-2 py-2 text-xs">
                <span className="mt-1 size-2.5 rounded-full" style={{ backgroundColor: colors[method] }} />
                <div className="flex-1">
                  {PAYMENT_METHOD_LABEL[method]}
                  <p className="text-slate-500">{money(amount)}</p>
                </div>
                <strong>{percent.format(share)}</strong>
              </li>
            ))}
        </ul>
      </div>
    </RevenuePanel>
  )
}
