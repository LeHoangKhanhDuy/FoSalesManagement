import { QRCodeSVG } from 'qrcode.react'
import { RetryButton } from '@/components/common/RetryButton'
import { useQuery } from '@/hooks/useQuery'
import { formatCurrency } from '@/lib/format'
import type { OrderPayment } from '@/modules/orders/types/orders.types'
import { useQrStatus } from '@/modules/sales/hooks/useQrStatus'
import { getPaymentQr } from '@/modules/sales/services/paymentQr.service'

interface Props {
  id: string
  payment: OrderPayment
  onRefresh: () => void
}

export function PendingOrderQr({ id, payment, onRefresh }: Props) {
  const { data, error, reload } = useQuery(getPaymentQr, { id, paymentId: payment.id, amount: payment.amount })
  const { message, review } = useQrStatus(id, data?.paymentId, () => onRefresh())

  return (
    <div className="mt-3 rounded-lg border border-slate-100 p-3 text-center text-sm text-slate-600">
      {error ? (
        <div className="flex items-center justify-between gap-2 text-rose-600">
          {error}
          <RetryButton onClick={reload} />
        </div>
      ) : data && !review ? (
        <>
          <QRCodeSVG value={data.payload} size={184} marginSize={4} className="mx-auto" />
          <p className="font-semibold text-slate-900">
            {formatCurrency(data.amount)} | {data.paymentCode}
          </p>
          <p>
            {data.recipient.holder} | {data.recipient.account}
          </p>
        </>
      ) : null}
      {!error && (
        <p role="status" className="mt-1 text-xs text-amber-700">
          {message || 'Đang chờ SePay xác nhận'}
        </p>
      )}
    </div>
  )
}
