import { useState } from 'react'
import { ChoiceField } from '@/components/ui/ChoiceField'
import { DatePicker } from '@/components/ui/DatePicker'
import { Field } from '@/components/ui/FormField'
import { formatCurrency } from '@/lib/format'
import type { Company, Plan } from '@/modules/platform/types/platform.types'
import { asDate, displayDate, planStatus, todayVN } from '@/modules/platform/utils/planDates'

export function SubscriptionFields({ plans, company }: { plans: Plan[]; company?: Company }) {
  const today = todayVN()
  const extend = company && !company.cancelled && company.expires >= today
  const minimum = asDate(extend ? company.expires : today)
  if (extend && minimum) minimum.setDate(minimum.getDate() + 1)
  const available = plans.filter(plan => planStatus(plan, today) === 'Đang cung cấp' &&
    (!extend || (plan.endDate && plan.endDate > company.expires)))
  const initial = available.find(plan => plan.name === company?.plan)
  const [chosen, setChosen] = useState(initial)
  const [expires, setExpires] = useState(() => asDate(initial?.endDate))

  if (!available.length) return <p className="text-sm text-amber-700">
    {extend ? 'Chưa có gói đang cung cấp kết thúc sau hạn hiện tại của công ty.' : 'Chưa có gói khả dụng. Vui lòng kiểm tra thời gian và trạng thái tại Gói dịch vụ.'}
  </p>
  return <>
    <ChoiceField label="Gói dịch vụ" name="plan" initial={initial?.name ?? ''} placeholder="Chọn gói dịch vụ"
      options={available.map(plan => ({ value: plan.name, label: plan.name }))}
      onChange={value => {
        const plan = available.find(p => p.name === value)
        setChosen(plan)
        setExpires(asDate(plan?.endDate))
      }} />
    {chosen && <p className="text-sm text-slate-500">
      {chosen.price !== null && formatCurrency(chosen.price) + ' · '}
      {displayDate(chosen.startDate)} – {displayDate(chosen.endDate)}
    </p>}
    <Field label="Ngày hết hạn" required>
      <input type="hidden" name="expires" value={expires?.toLocaleDateString('sv-SE') ?? ''} />
      <DatePicker disabled={!chosen} value={expires} onChange={setExpires} minDate={minimum}
        maxDate={asDate(chosen?.endDate)} placeholder="Chọn ngày hết hạn" />
    </Field>
  </>
}
