import { useState } from 'react'
import { Search, TicketPercent } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { formatCurrency } from '@/lib/format'
import type { useVoucherOptions } from '@/modules/sales/hooks/useVoucherOptions'
import type { Voucher } from '@/modules/sales/types/sales.types'
import { describeVoucher } from '@/modules/sales/utils/cart.utils'

interface Props {
  offers: ReturnType<typeof useVoucherOptions>
  selected: Voucher | null
  onApply: (voucher: Voucher) => void
}

export function VoucherPicker({ offers, selected, onApply }: Props) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const { options, loading, error, retry } = offers
  const eligible = options.filter(option => option.savings > 0)
  const best = eligible[0]
  const keyword = query.trim().toLowerCase()
  const filtered = open ? options.filter((option) => [option.name, option.code].some((value) => value.toLowerCase().includes(keyword))) : []
  const close = () => {
    setOpen(false)
    setQuery('')
  }

  if (loading) return <p className="text-xs text-slate-500" role="status">Đang tìm ưu đãi…</p>
  if (error) return (
    <div className="flex items-center justify-between text-xs text-rose-600">
      {error}
      <Button size="sm" variant="outline" onClick={retry}>Thử lại</Button>
    </div>
  )
  if (!options.length) return null

  return (
    <div className="flex flex-wrap items-center justify-between gap-1">
      <Button size="sm" variant="ghost" leftIcon={<TicketPercent className="size-4" />} onClick={() => setOpen(true)}>
        Voucher ({eligible.length})
      </Button>
      {best && !selected && (
        <Button size="sm" variant="soft" title={best.code} onClick={() => onApply(best)}>
          Tốt nhất | Giảm {formatCurrency(best.savings)}
        </Button>
      )}
      {best && selected?.voucherMode === 'auto' && selected.code !== best.code && (
        <Button size="sm" variant="soft" onClick={() => onApply(best)}>Đổi mã | Giảm {formatCurrency(best.savings)}</Button>
      )}
      <Modal open={open} onClose={close} title="Chọn voucher">
        <Input autoFocus leftIcon={<Search />} placeholder="Tìm tên hoặc mã voucher" value={query} onChange={(e) => setQuery(e.target.value)} />
        <div className="mt-3 max-h-[50vh] space-y-2 overflow-y-auto">
          {!filtered.length && <p className="py-6 text-center text-sm text-slate-500">Không tìm thấy voucher</p>}
          {filtered.map((option) => (
            <div key={option.code} className="flex items-center justify-between gap-3 rounded-lg border border-slate-100 p-3">
              <div className="min-w-0 space-y-1">
                <p className="break-words text-sm font-semibold text-slate-900">{option.code} | {option.name}</p>
                <p className="text-xs text-slate-500">{describeVoucher(option)}</p>
                <p className={option.reason ? 'text-xs text-amber-700' : 'text-xs font-semibold text-primary-700'}>
                  {option.reason || (option === best ? 'Tốt nhất | ' : '') + 'Giảm ' + formatCurrency(option.savings)}
                </p>
              </div>
              <Button size="sm" variant="soft" disabled={!option.savings || selected?.code === option.code}
                onClick={() => { onApply(option); close() }}>
                {selected?.code === option.code ? 'Đang dùng' : 'Áp dụng'}
              </Button>
            </div>
          ))}
        </div>
      </Modal>
    </div>
  )
}
