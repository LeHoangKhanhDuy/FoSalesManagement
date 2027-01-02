import { usePlan } from '@/hooks/usePlan'
import { QRCodeSVG } from 'qrcode.react'
import { toast } from 'sonner'
import { RetryButton } from '@/components/common/RetryButton'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { formatCurrency } from '@/lib/format'
import { playCheckout } from '@/lib/sound'
import { ordersService } from '@/modules/orders/services/orders.service'
import type { OrderDetail } from '@/modules/orders/types/orders.types'
import { useQrStatus } from '@/modules/sales/hooks/useQrStatus'
import { useBroadcastPayment } from '@/modules/sales/hooks/useCustomerDisplay'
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
  const plan = usePlan()
  const payment = order.payments.find((p) => p.status === 'pending')
  const { busy, message, review, check } = useQrStatus(order.id, payment?.id, async (isActive) => {
    const result = await ordersService.get(order.id)
    if (!isActive()) return
    const line = result.payments.find((p) => p.id === payment?.id)
    if (result.status === 'completed' && line?.status === 'confirmed' && line.confirmedAt && line.amount === order.pendingAmount) {
      playCheckout()
      toast.success('Thanh toán thành công')
      onPaid(result)
    } else if (result.status !== 'pending') {
      toast.warning('Đơn không còn chờ thanh toán')
      onClose()
    }
  })
  useBroadcastPayment(review ? '' : (qr?.payload ?? ''), qr?.amount ?? 0, false)

  return (
    <Modal
      open
      title="Chờ thanh toán"
      className="max-w-md"
      onClose={() => !busy && onClose()}
      footer={
        <>
          <Button variant="outline" disabled={busy} onClick={onClose}>
            Để sau
          </Button>
        </>
      }
    >
      <div className="space-y-3 text-center text-sm text-slate-600">
        <p>
          {order.code} | {payment?.method === 'ewallet' ? 'Ví hỗ trợ VietQR' : 'Chuyển khoản'}
        </p>
        <p className="text-3xl font-bold text-primary-600">{formatCurrency(order.pendingAmount)}</p>
        {review ? null : qr ? (
          <>
            <QRCodeSVG value={qr.payload} size={232} marginSize={4} className="mx-auto max-w-full rounded-xl border border-slate-100" />
            <p className="font-semibold text-slate-900">{qr.recipient.holder}</p>
            <p>
              Nội dung | <strong className="select-all text-slate-900">{qr.paymentCode}</strong>
            </p>
            <p>
              BIN {qr.recipient.bin} | {qr.recipient.account}
            </p>
          </>
        ) : qrError ? (
          <div role="alert" className="flex flex-col items-center gap-2 rounded-lg bg-rose-50 p-3 text-rose-700">
            {qrError}
            <RetryButton onClick={onRetry} />
          </div>
        ) : (
          <p role="status" className="py-10">
            Đang tải mã QR…
          </p>
        )}
        <div className="flex flex-wrap justify-center gap-2">
          {plan.allows('display') && (
            <Button variant="outline" onClick={openCustomerDisplay}>
              Màn hình khách
            </Button>
          )}
          <Button variant="outline" disabled={busy} onClick={check}>
            Kiểm tra giao dịch
          </Button>
        </div>
        <p role="status" className="rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
          {message || 'Tự động cập nhật khi SePay báo tiền về. Giữ nguyên số tiền và nội dung chuyển khoản.'}
        </p>
      </div>
    </Modal>
  )
}
