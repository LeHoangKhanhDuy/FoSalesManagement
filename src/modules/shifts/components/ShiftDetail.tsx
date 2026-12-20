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

export function ShiftDetail({
  s,
  busy,
  run,
}: {
  s: Shift
  busy: boolean
  run: (fn: () => Promise<Shift>, print?: boolean) => Promise<boolean>
}) {
  const { user } = useAuth()
  const [counted, setCounted] = useState(s.counted)
  const retained = s.retained
  const [note, setNote] = useState(s.note)
  const [print, setPrint] = useState(true)
  const [modal, setModal] = useState<'entry' | 'close' | null>(null)
  const [amount, setAmount] = useState<number | null>(null)
  const [sign, setSign] = useState(1)
  const [reason, setReason] = useState('')
  const difference = counted === null ? null : counted - s.expected
  const invalid = counted === null || retained > counted
  const blocked = invalid || s.pending > 0 || (!!difference && !note.trim())
  const payload = { counted, note }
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
        <Summary s={s}>
          {!closed && (
            <Button variant="soft" size="sm" onClick={() => setModal('entry')}>
              + Thu / chi
            </Button>
          )}
        </Summary>
        <section className={panel + ' space-y-4'}>
          <h2 className="text-xl font-bold">Kiểm đếm & bàn giao</h2>
          {closed ? (
            <Row label="Tiền mặt thực đếm" value={s.counted!} />
          ) : (
            <div>
              <Counter apply={setCounted} />
              <Amount label="Tiền mặt thực đếm" value={counted} onChange={setCounted} />
            </div>
          )}
          {difference !== null && (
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
          )}
          <Row label="Mức tiền giữ trong két" value={retained} />
          <div className="rounded-lg bg-primary-50 px-3 py-1 font-bold text-primary-800">
            {counted === null ? (
              'Chưa kiểm đếm'
            ) : invalid ? (
              'Cần bổ sung ' + money(retained - counted) + ' để đủ mức giữ két'
            ) : (
              <Row label="Tiền cần bàn giao" value={counted - retained} />
            )}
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
        </section>
      </div>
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
              disabled={busy || counted === null}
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
              {code(s)} · {s.cashier.name} · {s.register}
            </p>
            <Row label="Bàn giao" value={Number(counted) - retained} />
            <p>{difference ? 'Ca lệch quỹ sẽ chuyển sang chờ duyệt. ' : ''}Sau khi kết ca, số liệu sẽ được khóa.</p>
          </>
        )}
      </Modal>
    </>
  )
}
