import { useState } from 'react'
import { ChoiceField } from '@/components/ui/ChoiceField'
import { DatePicker } from '@/components/ui/DatePicker'
import { DisabledField, Field } from '@/components/ui/FormField'
import { formatCurrency } from '@/lib/format'
import type { Company, Plan } from '@/modules/platform/types/platform.types'
import { asDate, cycles, todayVN } from '@/modules/platform/utils/planDates'

interface Props {
  plans: Plan[]
  company?: Company
  editing?: boolean
}

export function SubscriptionFields({ plans, company, editing }: Props) {
  const today = todayVN()
  const available = plans.filter(plan => plan.active && plan.billingCycle)
  const initial = available.find(plan => plan.name === company?.plan)
  const [chosen, setChosen] = useState(initial)
  const plan = editing ? plans.find(item => item.name === company?.plan) : chosen
  const pricing = plan?.billingCycle
    ? cycles[plan.billingCycle] + (plan.price ? ' | ' + formatCurrency(plan.price) : '')
    : undefined
  const extend = !editing && company && !company.cancelled && company.expires >= today
  const [start, setStart] = useState(() => asDate(editing || extend ? company?.startDate : today))
  const [end, setEnd] = useState(() => asDate(editing ? company?.expires : undefined))
  const minimum = asDate(extend ? company.expires : today)
  if (minimum && extend) minimum.setDate(minimum.getDate() + 1)
  const minEnd = editing || !minimum || (start && start > minimum) ? start : minimum

  return <>
    {editing ? <div className="grid gap-3 sm:grid-cols-2">
      <DisabledField label="Gói dịch vụ" value={company?.plan} />
      <DisabledField label="Chu kỳ và giá gói" value={pricing} />
    </div>
      : available.length ? <ChoiceField label="Gói dịch vụ" name="plan" initial={initial?.name ?? ''} placeholder="Chọn gói dịch vụ"
        options={available.map(plan => ({ value: plan.name, label: plan.name }))}
        onChange={value => setChosen(available.find(plan => plan.name === value))} />
      : <p className="text-sm text-amber-700">Chưa có gói dịch vụ đang cung cấp.</p>}
    {!editing && pricing && <p className="text-sm text-slate-500">{pricing}</p>}
    <div className="grid gap-3 sm:grid-cols-2">
      <Field label="Ngày bắt đầu" required={!editing || !!company?.startDate}>
        <input type="hidden" name="startDate" value={start?.toLocaleDateString('sv-SE') ?? ''} />
        <DatePicker value={start} onChange={date => {
          setStart(date)
          if (date && end && date > end) setEnd(undefined)
        }} placeholder="Chọn ngày bắt đầu" />
      </Field>
      <Field label="Ngày kết thúc" required>
        <input type="hidden" name="expires" value={end?.toLocaleDateString('sv-SE') ?? ''} />
        <DatePicker value={end} onChange={setEnd} minDate={minEnd} align="end" placeholder="Chọn ngày kết thúc" />
      </Field>
    </div>
  </>
}
