import { useCashCount } from '../hooks/useCashCount'
import { useState } from 'react'
import { Lock, Printer, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { formatCurrency as money } from '@/lib/format'
import { useAuth } from '@/modules/auth/hooks/useAuth'
import { Amount, Counter } from '@/modules/shifts/components/CashFields'
import { Metrics, Summary, Slip, Row } from '@/modules/shifts/components/ShiftSummary'
import { shifts } from '@/modules/shifts/services/shifts.service'
import type { Shift } from '@/modules/shifts/types/shifts.types'
import { input, panel, code, time, status } from '@/modules/shifts/components/shiftPresentation'

type ShiftProps = {
  s: Shift
  busy: boolean
  run: (fn: () => Promise<Shift>, print?: boolean) => Promise<boolean>
}

function ReserveCount({ s, busy, run }: ShiftProps) {
  const reserve = useCashCount(null)
  const delta = reserve.total - s.retained
  return (
    <>
      <Row label="Mức giữ két của cửa hàng" value={s.retained} />
      <Counter counts={reserve.counts} onChange={reserve.setCounts} />
      <Row label="Tổng tính" value={reserve.total} />
      <div
        aria-live="polite"
        className={
          'rounded-lg p-3 text-sm font-semibold ' +
          (delta ? 'bg-amber-50 text-amber-900' : 'bg-emerald-50 text-emerald-800')
        }
      >
        {delta === 0 ? 'Đủ tiền giữ trong két' : (delta < 0 ? 'Còn thiếu ' : 'Dư ') + money(Math.abs(delta))}
      </div>
      <Button
        className="w-full"
        loading={busy}
        disabled={delta !== 0}
        onClick={() => run(() => shifts.change(s, 'reserve', { counts: reserve.counts }))}
      >
        Chốt tiền để lại trong két
      </Button>
    </>
  )
}

export function ShiftDetail({ s, busy, run }: ShiftProps) {
  const { user } = useAuth()
  const confirmed = !!s.reserveConfirmedAt
  const withdrawal = useCashCount(s.withdrawalCounts)
  const taken = s.closedAt ? (s.handover ?? 0) : withdrawal.total
  const counted = s.retained + taken
  const retained = s.retained
  const [note, setNote] = useState(s.note)
  const [print, setPrint] = useState(true)
  const [modal, setModal] = useState<'entry' | 'close' | null>(null)
  const [amount, setAmount] = useState<number | null>(null)
  const [sign, setSign] = useState(1)
  const [reason, setReason] = useState('')
  const difference = counted - s.expected
  const invalid = !confirmed || counted > 2147483647
  const blocked = invalid || s.pending > 0 || (!!difference && !note.trim())
  const payload = { counts: withdrawal.counts, note }
  const closed = !!s.closedAt
  async function submit() {
    const ok =
      modal === 'entry'
        ? await run(() => shifts.change(s, 'entries', { amount: sign * Number(amount), reason }))
        : await run(() => shifts.change(s, 'close', payload), print)
    if (ok) {
      setModal(null)
      setAmount(null)
      setReason('')
    }
  }
  return (
    <>
      <div className="flex flex-wrap items-center gap-3 text-sm text-slate-600">
        <b>{code(s)}</b>
        <span className="rounded-full bg-primary-50 px-3 py-1 font-semibold text-primary-700">{status(s)}</span>
        {s.cashier.name} | {s.register} | {time(s.openedAt)} {s.closedAt && ' – ' + time(s.closedAt)}
        {!closed && (
          <Button
            variant="ghost"
            size="sm"
            disabled={busy}
            onClick={() =>
              run(async () => {
                const fresh = await shifts.get(s.id)
                if (!fresh) throw Error()
                return fresh
              })
            }
          >
            <RefreshCw size={15} />
            Cập nhật
          </Button>
        )}
      </div>
      {!!s.pending && (
        <p className="rounded-lg bg-amber-50 p-3 text-amber-900">
          Cần xử lý {s.pending} đơn chờ thanh toán trước khi kết ca.
        </p>
      )}
      <Metrics s={s} />
      <div className="grid gap-4 lg:grid-cols-[46%_1fr]">
        <Summary s={s} taken={closed ? s.handover : confirmed ? taken : null}>
          {!closed && !confirmed && (
            <Button variant="soft" size="sm" onClick={() => setModal('entry')}>
              + Thu / chi
            </Button>
          )}
        </Summary>
        <section className={panel + ' space-y-4'}>
          <h2 className="text-xl font-bold">
            {closed ? 'Kết quả bàn giao' : confirmed ? '2. Đếm tiền mặt lấy ra' : '1. Đếm tiền để lại trong két'}
          </h2>
          {!closed && !confirmed ? (
            <ReserveCount s={s} busy={busy} run={run} />
          ) : (
            <>
              <div className="rounded-lg bg-emerald-50 px-3 text-emerald-800">
                <Row label="Đã để lại trong két" value={retained} />
              </div>
              {!closed && s.counted != null && s.counted % 1000 !== 0 && (
                <p className="text-sm text-amber-800">Bản nháp cũ có tiền lẻ dưới 1.000đ. Vui lòng kiểm đếm lại trước khi chốt.</p>
              )}
              {!closed && <Counter counts={withdrawal.counts} onChange={withdrawal.setCounts} />}
              {invalid && !closed && <p role="alert">Tổng tiền vượt giới hạn cho phép.</p>}
              <Row label="Tiền mặt dự kiến lấy ra" value={s.expected - retained} />
              <div className="rounded-lg bg-primary-50 px-3 font-bold text-primary-800">
                <Row label="Tiền mặt đã lấy ra" value={taken} />
              </div>
              <div
                className={
                  'flex justify-between rounded-lg p-3 text-sm font-semibold ' +
                  (difference < 0
                    ? 'bg-rose-50 text-rose-700'
                    : difference > 0
                      ? 'bg-amber-50 text-amber-800'
                      : 'bg-emerald-50 text-emerald-700')
                }
              >
                <span>{difference < 0 ? 'Thiếu tiền' : difference > 0 ? 'Thừa tiền' : 'Khớp quỹ'}</span>Chênh lệch{' '}
                {money(difference)}
              </div>
              {closed ? (
                <p className="break-words">{s.note}</p>
              ) : (
                <label className="block text-sm font-medium">
                  {difference ? 'Lý do chênh lệch (bắt buộc)' : 'Ghi chú bàn giao'}
                  <textarea
                    className={input + ' mt-2'}
                    maxLength={500}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Nhập ghi chú…"
                  />
                </label>
              )}
            </>
          )}
        </section>
      </div>
      {(closed || confirmed) && (
        <div className={panel + ' flex flex-wrap items-center justify-end gap-3'}>
          {closed ? (
            <>
              <Slip s={s} />
              <Button variant="outline" onClick={() => window.print()}>
                <Printer size={17} />
                In phiếu
              </Button>
              {!s.approvedAt && user && user.role !== 'cashier' && (
                <Button disabled={busy} onClick={() => run(() => shifts.change(s, 'approve'))}>
                  Duyệt chênh lệch
                </Button>
              )}
            </>
          ) : (
            <>
              <label className="mr-auto flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  className="size-4 accent-primary-600"
                  checked={print}
                  onChange={(e) => setPrint(e.target.checked)}
                />
                In phiếu sau khi kết ca
              </label>
              <Button
                variant="outline"
                disabled={busy || invalid}
                onClick={() => run(() => shifts.change(s, 'draft', payload))}
              >
                Lưu nháp
              </Button>
              <Button disabled={busy || blocked} onClick={() => setModal('close')}>
                <Lock size={16} />
                Xác nhận kết ca
              </Button>
            </>
          )}
        </div>
      )}
      <Modal
        open={!!modal}
        onClose={() => setModal(null)}
        title={modal === 'entry' ? 'Thu / chi tiền mặt' : 'Xác nhận kết ca'}
        footer={
          <Button loading={busy} disabled={modal === 'entry' ? !amount || !reason.trim() : blocked} onClick={submit}>
            {modal === 'entry' ? 'Ghi nhận' : 'Kết ca'}
          </Button>
        }
      >
        {modal === 'entry' ? (
          <div className="space-y-3">
            <select className={input} value={sign} onChange={(e) => setSign(Number(e.target.value))}>
              <option value="1">Thu tiền</option>
              <option value="-1">Chi tiền</option>
            </select>
            <Amount label="Số tiền" value={amount} onChange={setAmount} />
            <input
              className={input}
              maxLength={200}
              placeholder="Lý do thu chi"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </div>
        ) : (
          <>
            <p>
              {code(s)} | {s.cashier.name} | {s.register}
            </p>
            <p className="py-2">Tổng tiền nộp: <strong className="whitespace-nowrap font-semibold tabular-nums">{money(taken)}</strong></p>
            <p>{difference ? 'Ca lệch quỹ sẽ chuyển sang chờ duyệt. ' : ''}Sau khi kết ca, số liệu sẽ được khóa.</p>
          </>
        )}
      </Modal>
    </>
  )
}
