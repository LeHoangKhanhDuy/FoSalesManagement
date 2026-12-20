import { createPortal } from 'react-dom'
import { ReceiptText, TrendingUp, Undo2 } from 'lucide-react'
import { formatCurrency as money } from '@/lib/format'
import type { Shift } from '@/modules/shifts/types/shifts.types'
import { panel, code, time, status } from '@/modules/shifts/components/shiftPresentation'

export function Metrics({ s }: { s: Shift }) {
  return (
    <div className={panel + ' grid gap-4 md:grid-cols-3 md:divide-x md:divide-slate-200'}>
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
function Ledger({ s }: { s: Shift }) {
  return (
    <>
      <Row label="Tiền đầu ca" value={s.opening} />
      <Row label="Bán hàng tiền mặt" value={s.methods.cash} />
      <Row label="Hoàn tiền mặt" value={-s.cashRefund} />
      <Row label="Thu khác" value={s.income} />
      <Row label="Chi trong ca" value={-s.expense} />
      <div className="border-y border-slate-200 py-1 font-bold">
        <Row label="Tiền mặt dự kiến" value={s.expected} />
      </div>
      <h3 className="my-2 font-bold">Thanh toán khác</h3>
      <Row label="Chuyển khoản" value={s.methods.transfer} />
      <Row label="Thẻ" value={s.methods.card} />
      <Row label="Ví điện tử" value={s.methods.ewallet} />
      <Row label="Điểm quy đổi" value={s.methods.points} />
    </>
  )
}
export function Summary({ s, children }: { s: Shift; children: React.ReactNode }) {
  return (
    <section className={panel + ' text-sm'}>
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-lg font-bold">
          Đối soát tiền mặt
        </h2>
        {children}
      </div>
      <Ledger s={s} />
      {!!s.entries.length && (
        <details className="border-t border-slate-200 pt-3">
          <summary className="cursor-pointer font-medium">Chi tiết thu chi ({s.entries.length})</summary>
          {s.entries.map((e) => (
            <Row key={e.id} label={e.reason} value={e.amount} />
          ))}
        </details>
      )}
    </section>
  )
}
export function Slip({ s }: { s: Shift }) {
  return createPortal(
    <div className="print-receipt receipt">
      <div className="c store">{s.store.name}</div>
      <div className="c b">PHIẾU KẾT CA · {code(s)}</div>
      <p>
        {s.cashier.name} · {s.register}
      </p>
      <p>Mở: {time(s.openedAt)}</p>
      <p>Đóng: {time(s.closedAt!)}</p>
      <p>
        {status(s)} · {s.completed} đơn
      </p>
      <Row label="Doanh thu thuần" value={s.revenue} />
      <Row label="Đã hoàn tiền" value={s.refunded} />
      <Ledger s={s} />
      <Row label="Thực đếm" value={s.counted!} />
      <Row label="Chênh lệch" value={s.difference!} />
      <Row label="Để lại" value={s.retained} />
      <Row label="Bàn giao" value={s.handover!} />
      <p className="break-words">{s.note}</p>
      <div className="row mt-4 mb-12">
        <span>Người giao</span>
        <span>Người nhận</span>
      </div>
    </div>,
    document.body,
  )
}
