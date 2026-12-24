import { denominations } from '../hooks/useCashCount'
import type { CashCounts } from '../types/shifts.types'
import { formatCurrency as money, formatNumber, parseNumber } from '@/lib/format'
import { input } from '@/modules/shifts/components/shiftPresentation'

export function Amount({
  label,
  value,
  onChange,
}: {
  label: string
  value: number | null
  onChange: (n: number | null) => void
}) {
  return (
    <label className="block text-sm font-medium">
      {label}
      <input
        className={input + ' mt-1 text-right text-lg font-bold tabular-nums'}
        inputMode="numeric"
        placeholder="0"
        value={value === null ? '' : formatNumber(value)}
        onFocus={(e) => e.target.select()}
        onChange={(e) => {
          const raw = e.target.value.replace(/\./g, '')
          if (/^\d{0,10}$/.test(raw)) onChange(raw ? parseNumber(raw) : null)
        }}
      />
    </label>
  )
}

export function Counter({ counts, onChange }: { counts: CashCounts; onChange: (counts: CashCounts) => void }) {
  function field(key: string, label: string, placeholder: string) {
    return (
      <label key={key} className="flex items-center justify-between gap-2 text-sm">
        <span className="tabular-nums">{label}</span>
        <input
          className={input + ' max-w-24 py-1.5 text-right'}
          inputMode="numeric"
          placeholder={placeholder}
          value={counts[key] || ''}
          onFocus={(e) => e.target.select()}
          onChange={(e) => {
            const raw = e.target.value
            if (!/^\d{0,5}$/.test(raw)) return
            const next = { ...counts }
            if (Number(raw)) next[key] = Number(raw)
            else delete next[key]
            onChange(next)
          }}
        />
      </label>
    )
  }
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2">
        {denominations.map((v) => field(String(v), money(v), '0 tờ'))}
      </div>
      <div className="flex justify-end">
        <button type="button" onClick={() => onChange({})} className="text-sm font-semibold text-primary-700">
          Đếm lại
        </button>
      </div>
    </div>
  )
}
