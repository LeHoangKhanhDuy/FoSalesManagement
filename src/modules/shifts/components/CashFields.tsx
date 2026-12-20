import { useState } from 'react'
import { Calculator } from 'lucide-react'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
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

const values = [500000, 200000, 100000, 50000, 20000, 10000, 5000, 2000, 1000]
export function Counter({ apply }: { apply: (value: number) => void }) {
  const [open, setOpen] = useState(false)
  const [counts, setCounts] = useState<Record<number, number>>({})
  const total = values.reduce((sum, v) => sum + v * (counts[v] || 0), 0)
  return (
    <>
      <button
        className="float-right flex items-center gap-1 text-sm font-semibold text-primary-700 cursor-pointer"
        onClick={() => setOpen(true)}
      >
        <Calculator size={16} />
        Đếm theo mệnh giá
      </button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Đếm theo mệnh giá"
        footer={
          <Button
            onClick={() => {
              apply(total)
              setOpen(false)
            }}
          >
            Áp dụng {money(total)}
          </Button>
        }
      >
        {values.map((v) => (
          <label key={v} className="grid grid-cols-3 items-center gap-2 py-1 text-sm">
            {money(v)}
            <input
              className={input + ' text-right'}
              inputMode="numeric"
              placeholder="0 tờ"
              value={counts[v] || ''}
              onChange={(e) => {
                if (/^\d{0,5}$/.test(e.target.value)) setCounts({ ...counts, [v]: Number(e.target.value) })
              }}
            />
            <span className="text-right">{money(v * (counts[v] || 0))}</span>
          </label>
        ))}
      </Modal>
    </>
  )
}
