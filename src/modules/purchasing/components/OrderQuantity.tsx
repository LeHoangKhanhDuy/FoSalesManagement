import { inputClass, NumberInput } from '@/components/ui/FormField'
import { cn } from '@/lib/cn'
import { splitQuantity } from '@/modules/purchasing/utils/quantity'

interface QuantityProps {
  value: number
  packSize: number
  unit: string
  name?: string
  onChange: (qty: number) => void
}

export function OrderQuantity({ value, packSize, unit, name = '', onChange }: QuantityProps) {
  if (packSize <= 1) return <NumberInput value={value} onChange={onChange} suffix={unit} className="h-9" />
  const { cartonQty, looseQty } = splitQuantity(value, packSize)
  const fields = [
    { label: 'Thùng', qty: cartonQty, convert: (n: number) => n * packSize + looseQty },
    { label: unit + ' lẻ', qty: looseQty, convert: (n: number) => cartonQty * packSize + n, max: packSize - 1 },
  ]
  return (
    <div className="space-y-1">
      <div className="grid grid-cols-2 gap-1">
        {fields.map(({ label, qty, convert, max }) => (
          <label key={label} className="text-xs text-slate-600">
            {label}
            <input
              aria-label={label + ' ' + name}
              className={cn(inputClass(), 'h-9 px-1 text-center font-bold tabular-nums')}
              inputMode="numeric"
              value={qty || ''}
              placeholder="0"
              onFocus={(event) => event.currentTarget.select()}
              onKeyDown={(event) => {
                if (event.key === 'Enter') event.currentTarget.blur()
              }}
              onChange={(event) => {
                const raw = event.target.value
                if (!/^\d*$/.test(raw)) return
                const n = Number(raw)
                const total = convert(n)
                if ((max === undefined || n <= max) && total <= 1_000_000) onChange(total)
              }}
            />
          </label>
        ))}
      </div>
      <p className="text-right text-xs text-slate-500">
        {packSize} {unit}/thùng | Tổng {value} {unit}
      </p>
    </div>
  )
}
