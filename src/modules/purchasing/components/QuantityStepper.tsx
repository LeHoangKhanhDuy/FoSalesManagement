import { Minus, Plus } from 'lucide-react'
import { splitQuantity } from '@/modules/purchasing/utils/quantity'

interface Props {
  value: number
  packSize: number
  unit: string
  name: string
  onStep?: (delta: number) => void
  onChange: (quantity: number) => void
}

const limit = 1_000_000
const buttonClass =
  'grid size-8 shrink-0 cursor-pointer place-items-center rounded-md text-slate-600 hover:bg-primary-50 hover:text-primary-700 disabled:cursor-not-allowed disabled:text-slate-300'

export function QuantityStepper({ value: total, packSize, unit, name, onStep, onChange }: Props) {
  const adjust = (delta: number) => (onStep ? onStep(delta) : onChange(total + delta))
  const packed = packSize > 1
  const { cartonQty, looseQty } = splitQuantity(total, packed ? packSize : 1)

  const stepper = (label: string, value: number, step: number, max: number) => (
    <div className="space-y-1">
      <p className="text-xs font-semibold text-slate-600">{label}</p>
      <div className="flex h-9 items-center rounded-lg border border-slate-200 bg-white px-0.5 focus-within:border-primary-500 focus-within:ring-2 focus-within:ring-primary-100">
        <button
          type="button"
          className={buttonClass}
          disabled={total < step}
          onClick={() => adjust(-step)}
          aria-label={`Bớt 1 ${label} của ${name}`}
        >
          <Minus className="size-4" />
        </button>
        <input
          aria-label={`${label} của ${name}`}
          inputMode="numeric"
          value={value || ''}
          placeholder="0"
          onFocus={(e) => e.currentTarget.select()}
          onKeyDown={(e) => {
            if (e.key === 'Enter') e.currentTarget.blur()
          }}
          onChange={(e) => {
            const raw = e.target.value
            const next = total + (Number(raw) - value) * step
            if (/^\d*$/.test(raw) && Number(raw) <= max && next <= limit) onChange(next)
          }}
          className="w-14 text-center text-sm font-bold text-slate-900 tabular-nums outline-none placeholder:text-slate-400"
        />
        <button
          type="button"
          className={buttonClass}
          disabled={total + step > limit}
          onClick={() => adjust(step)}
          aria-label={`Thêm 1 ${label} của ${name}`}
        >
          <Plus className="size-4" />
        </button>
      </div>
    </div>
  )

  return (
    <div className="flex flex-wrap gap-3">
      {packed && stepper('Thùng', cartonQty, packSize, limit)}
      {packed ? stepper(`${unit} lẻ`, looseQty, 1, packSize - 1) : stepper(unit || 'Số lượng', total, 1, limit)}
    </div>
  )
}
