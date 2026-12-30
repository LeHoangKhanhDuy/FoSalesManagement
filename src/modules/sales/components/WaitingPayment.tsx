import { useEffect, useRef, useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { toast } from 'sonner'
import { RetryButton } from '@/components/common/RetryButton'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { formatCurrency } from '@/lib/format'
import { errorMessage } from '@/lib/http'
import { playCheckout } from '@/lib/sound'
import { ordersService } from '@/modules/orders/services/orders.service'
import type { OrderDetail } from '@/modules/orders/types/orders.types'
import { openCustomerDisplay } from '@/modules/sales/utils/customerWindow'
import type { PaymentQr } from '@/modules/sales/services/paymentQr.service'

interface Props {
  order: OrderDetail
  qr: PaymentQr | null
  qrError?: string
  onRetry: () => void
  onPaid: (result: OrderDetail) => void
  onClose: () => void
}

export function WaitingPayment({ order, qr, qrError, onRetry, onPaid, onClose }: Props) {
  const [busy, setBusy] = useState(false)
  const [verified, setVerified] = useState(false)
  const [message, setMessage] = useState('')
  const [key] = useState(() => crypto.randomUUID())
  const locked = useRef(false)
  const mounted = useRef(false)
  const payment = order.payments.find((p) => p.status === 'pending')

  async function check(confirm = false, silent = false) {
    if (locked.current) {
      if (!silent) setMessage('Đang kiểm tra giao dịch, vui lòng đợi…')
      return
    }
    locked.current = true
    setBusy(true)
    try {
      if (confirm && verified && payment) {
        await ordersService.confirmPayment(order.id, { paymentId: payment.id }, key)
      }
      const result = await ordersService.get(order.id)
      if (!mounted.current) return
      const line = result.payments.find((p) => p.id === payment?.id)
      if (result.status === 'completed' && line?.status === 'confirmed' && line.confirmedAt && line.amount === order.pendingAmount) {
        playCheckout()
        toast.success('Thanh toán thành công')
        onPaid(result)
      } else if (result.status !== 'pending') {
        toast.warning('Đơn không còn chờ thanh toán')
        onClose()
      } else if (!silent) {
        setMessage('Chưa ghi nhận thanh toán trên FoSales. Vui lòng kiểm tra tài khoản nhận tiền.')
      }
    } catch (e) {
      if (mounted.current) setMessage(errorMessage(e, 'Không kiểm tra được giao dịch. Vui lòng thử lại.'))
    } finally {
      locked.current = false
      if (mounted.current) setBusy(false)
    }
  }

  useEffect(() => {
    mounted.current = true
    const timer = window.setInterval(() => void check(false, true), 5000)
    return () => {
      mounted.current = false
      clearInterval(timer)
    }
  }, [order.id])

  return (
    <Modal open title="Chờ thanh toán" className="max-w-md" onClose={() => !busy && onClose()}
      footer={<>
        <Button variant="outline" disabled={busy} onClick={onClose}>Để sau</Button>
        <Button disabled={busy || !verified || !payment} onClick={() => check(true)}>Xác nhận đã nhận tiền</Button>
      </>}
    >
      <div className="space-y-3 text-center text-sm text-slate-600">
        <p>{order.code} | {payment?.method === 'ewallet' ? 'Ví hỗ trợ VietQR' : 'Chuyển khoản'}</p>
        <p className="text-3xl font-bold text-primary-600">{formatCurrency(order.pendingAmount)}</p>
        {qr ? (
          <>
            <QRCodeSVG value={qr.payload} size={232} marginSize={4} className="mx-auto max-w-full rounded-xl border border-slate-100" />
            <p className="font-semibold text-slate-900">{qr.recipient.holder}</p>
            <p>BIN {qr.recipient.bin} | {qr.recipient.account}</p>
          </>
        ) : qrError ? (
          <div role="alert" className="flex flex-col items-center gap-2 rounded-lg bg-rose-50 p-3 text-rose-700">
            {qrError}
            <RetryButton onClick={onRetry} />
          </div>
        ) : <p role="status" className="py-10">Đang tải mã QR…</p>}
        <div className="flex flex-wrap justify-center gap-2">
          <Button variant="outline" onClick={openCustomerDisplay}>Màn hình khách</Button>
          <Button variant="outline" disabled={busy} onClick={() => check()}>Kiểm tra giao dịch</Button>
        </div>
        <p role="status" className="rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
          {message || 'Chỉ kiểm tra trạng thái đơn trên FoSales. Chưa kết nối sao kê ngân hàng hoặc ví.'}
        </p>
        <label className="flex cursor-pointer items-center gap-2 text-left">
          <input type="checkbox" checked={verified} onChange={(e) => setVerified(e.target.checked)} className="size-4 shrink-0 accent-primary-600" />
          Tôi đã đối chiếu đúng số tiền và mã đơn trên tài khoản nhận.
        </label>
      </div>
    </Modal>
  )
}
