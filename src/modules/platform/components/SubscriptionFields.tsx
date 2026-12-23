import { useState } from 'react'
import { ChoiceField } from '@/components/ui/ChoiceField'
import { DatePicker } from '@/components/ui/DatePicker'
import { Field } from '@/components/ui/FormField'
import { formatCurrency } from '@/lib/format'
import type { Company, Plan } from '@/modules/platform/types/platform.types'

function addDays(start: string, days: number) {
  const date = new Date(start + 'T00:00:00')
  date.setDate(date.getDate() + days)
  return date
}

export function SubscriptionFields({ plans, company }: { plans: Plan[]; company?: Company }) {
  const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date())
  const minimum = company && !company.cancelled && company.expires >= today
    ? addDays(company.expires, 1) : addDays(today, 0)
  const available = plans.filter(plan => plan.active)
  const initial = available.find(plan => plan.name === company?.plan)
  const suggest = (plan?: Plan) => plan?.days ? addDays(minimum.toLocaleDateString('sv-SE'), plan.days - 1) : undefined
  const [chosen, setChosen] = useState(initial)
  const [expires, setExpires] = useState(() => suggest(initial))

  if (!available.length) return <p className="text-sm text-amber-700">Hãy tạo hoặc bật một gói trong mục Gói dịch vụ trước.</p>
  return <>
    <ChoiceField label="Gói dịch vụ" name="plan" initial={initial?.name ?? ''} placeholder="Chọn gói dịch vụ"
      options={available.map(plan => ({ value: plan.name, label: plan.name }))}
      onChange={value => {
        const plan = available.find(p => p.name === value)
        setChosen(plan)
        setExpires(suggest(plan))
      }} />
    {chosen && chosen.price !== null && <p className="text-sm text-slate-500">
      {formatCurrency(chosen.price)} / {chosen.days} ngày
    </p>}
    <Field label="Ngày hết hạn" required>
      <input type="hidden" name="expires" value={expires?.toLocaleDateString('sv-SE') ?? ''} />
      <DatePicker value={expires} onChange={setExpires} minDate={minimum} placeholder="Chọn ngày hết hạn" />
    </Field>
  </>
}
