import { createPortal } from 'react-dom'
import { ReceiptText, TrendingUp, Undo2 } from 'lucide-react'
import { cn } from '@/lib/cn'
import { formatCurrency as money } from '@/lib/format'
import type { Shift } from '@/modules/shifts/types/shifts.types'
import { panel, code, status } from '@/modules/shifts/components/shiftPresentation'

const line = 'flex items-baseline justify-between gap-2 py-1 wrap-anywhere print:py-[0.06em]'
const divider = 'mt-2.5 border-t border-slate-300 pt-2.5 print:mt-1 print:border-black print:pt-1'
const totals = cn(divider, 'border-dashed font-bold')

export function Metrics({ s }: { s: Shift }) {
  return (
    <div className={cn(panel, 'grid gap-4 md:grid-cols-3 md:divide-x md:divide-slate-200')}>
      {[
        { icon: ReceiptText, label: 'Đơn hoàn tất', value: s.completed },
        { icon: TrendingUp, label: 'Doanh thu thuần', value: money(s.revenue) },
        { icon: Undo2, label: 'Đã hoàn tiền', value: money(s.refunded) },
      ].map(({ icon: Icon, label, value }) => (
        <div key={label} className="flex items-center gap-4">
          <Icon className="size-12 rounded-lg bg-primary-50 p-3 text-primary-600" />
          <div>
            <span className="text-sm text-slate-600">{label}</span>
            <div className="text-2xl font-bold">{value}</div>
          </div>
        </div>
      ))}
    </div>
  )
}
export function Row({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex justify-between gap-2 py-2">
      <span className="break-words">{label}</span>
      <span className="shrink-0 font-semibold tabular-nums">{money(value)}</span>
    </div>
  )
}

function AmountLine({ label, value, signed = false }: { label: string; value: number | null; signed?: boolean }) {
  return (
    <div className={line}>
      <span>{label}</span>
      <span className="max-w-3/5 shrink-0 text-right">{value === null ? '—' : (signed && value > 0 ? '+' : '') + money(value)}</span>
    </div>
  )
}

function Ledger({ s, taken, action }: { s: Shift; taken: number | null; action?: React.ReactNode }) {
  const counted = taken === null ? null : s.retained + taken
  const delta = counted === null ? null : counted - s.expected
  const differenceLabel = delta ? (delta > 0 ? 'Chênh lệch (thừa)' : 'Chênh lệch (thiếu)') : 'Chênh lệch'
  return (
    <>
      <section className="print:mt-1 print:border-t print:border-black print:pt-1">
        <h3 className={cn(line, 'font-bold')}>
          <span className="uppercase">Doanh thu</span>
          <span>{s.completed} đơn</span>
        </h3>
        <AmountLine label="Bán hàng tiền mặt" value={s.methods.cash} />
        <AmountLine label="Chuyển khoản" value={s.methods.transfer} />
        <AmountLine label="Thẻ" value={s.methods.card} />
        <AmountLine label="Ví điện tử" value={s.methods.ewallet} />
        <AmountLine label="Điểm quy đổi" value={s.methods.points} />
        <AmountLine label="Đã hoàn tiền" value={s.refunded} />
        <div className={totals}>
          <AmountLine label="Doanh thu thuần" value={s.revenue} />
        </div>
      </section>
      <section className={divider}>
        <div className={line}>
          <h3 className="font-bold uppercase">Đối soát tiền mặt</h3>
          {action}
        </div>
        <AmountLine label="Tiền đầu ca" value={s.opening} />
        <AmountLine label="Bán hàng tiền mặt (+)" value={s.methods.cash} />
        <AmountLine label="Hoàn tiền mặt (−)" value={s.cashRefund} />
        <AmountLine label="Thu khác (+)" value={s.income} />
        <AmountLine label="Chi trong ca (−)" value={s.expense} />
        <div className={totals}>
          <AmountLine label="Tiền mặt dự kiến" value={s.expected} />
          <AmountLine label="Tiền mặt thực đếm" value={counted} />
          <AmountLine label={differenceLabel} value={delta} signed />
        </div>
      </section>
      <section className={divider}>
        <h3 className="font-bold uppercase">Bàn giao</h3>
        <AmountLine label="Để lại quầy" value={s.retained} />
        <div className={cn(divider, 'border-b-2 pb-2.5 text-[1.12em] font-extrabold print:pb-1')}>
          <AmountLine label="Tổng tiền nộp" value={taken} />
        </div>
      </section>
    </>
  )
}

export function Summary({ s, taken, children }: { s: Shift; taken: number | null; children: React.ReactNode }) {
  return (
    <section className={cn(panel, 'text-sm tabular-nums')}>
      <Ledger s={s} taken={taken} action={children} />
      {!!s.entries.length && (
        <details className="pt-3">
          <summary className="cursor-pointer font-medium">Chi tiết thu chi ({s.entries.length})</summary>
          {s.entries.map((e) => (
            <Row key={e.id} label={e.reason} value={e.amount} />
          ))}
        </details>
      )}
    </section>
  )
}

const timestamp = new Intl.DateTimeFormat('vi-VN', {
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  timeZone: 'Asia/Ho_Chi_Minh',
})

export function Slip({ s }: { s: Shift }) {
  return createPortal(
    <div data-shift-slip className="hidden w-[80mm] bg-white px-[4mm] pt-[4mm] pb-[6mm] text-[11.5px] leading-[1.3] text-black tabular-nums print:block print:[page:receipt]">
      <div className="text-center text-[13px] font-extrabold uppercase">{s.store.name}</div>
      <div className="text-center text-base font-bold">PHIẾU KẾT CA</div>
      <div className="text-center font-bold">
        {code(s)} | {status(s)}
      </div>
      <div className="my-1 border-t border-dashed border-black" />
      <div className={cn(line, 'font-bold')}>
        <span>{s.cashier.name}</span>
        <span>{s.register}</span>
      </div>
      <div className={line}>
        <span>Mở ca</span>
        <span>{timestamp.format(new Date(s.openedAt))}</span>
      </div>
      <div className={line}>
        <span>Đóng ca</span>
        <span>{timestamp.format(new Date(s.closedAt!))}</span>
      </div>
      <Ledger s={s} taken={s.handover} />
      <p className="mt-1 whitespace-pre-wrap break-words">
        <b>Ghi chú</b> {s.note || '—'}
      </p>
      <div className="mt-3 mb-12 grid grid-cols-2 text-center">
        {['Người giao', 'Người nhận'].map((label) => (
          <div key={label}>
            <b>{label}</b>
            <div className="text-[10px]">(Ký, ghi rõ họ tên)</div>
          </div>
        ))}
      </div>
    </div>,
    document.body,
  )
}
