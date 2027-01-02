import { useState } from 'react'
import { Switch } from '@/components/ui/Switch'
import { Field, inputClass } from '@/components/ui/FormField'
import { features, limits, type Feature, type Resource, type PlanRules } from '@/config/plan'

export function PlanRulesFields({ plan }: { plan?: PlanRules }) {
  const [off, setOff] = useState<Feature[]>(plan?.disabledFeatures ?? [])
  return (
    <>
      <fieldset className="space-y-2">
        <legend className="text-xs font-semibold text-slate-700">Tính năng theo gói</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {(Object.keys(features) as Feature[]).map((key) => {
            const checked = !off.includes(key)
            return (
              <div key={key} className="flex items-center justify-between gap-2 rounded-lg border border-slate-100 px-3 py-2.5 text-sm">
                {features[key]}
                {!checked && <input type="hidden" name="disabledFeatures" value={key} />}
                <Switch label={features[key]} checked={checked} onChange={(on) => setOff(on ? off.filter((k) => k !== key) : [...off, key])} />
              </div>
            )
          })}
        </div>
      </fieldset>
      <fieldset className="space-y-2">
        <legend className="text-xs font-semibold text-slate-700">Giới hạn cho mỗi công ty</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {(Object.keys(limits) as Resource[]).map((key) => (
            <Field key={key} label={limits[key]}>
              <input className={inputClass()} type="number" name={key} defaultValue={plan?.[key] ?? ''} min={0} max={2147483647} step={1} placeholder="Không giới hạn" />
            </Field>
          ))}
        </div>
        <p className="text-xs text-slate-500">Để trống nếu không giới hạn. Nhập 0 để chặn tạo mới. Đơn hàng tính theo tháng dương lịch, gồm cả đơn đã hủy.</p>
      </fieldset>
    </>
  )
}
