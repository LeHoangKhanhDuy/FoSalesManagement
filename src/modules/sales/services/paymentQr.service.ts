import { http } from '@/lib/http'
import type { PaymentSettings } from '@/modules/stores/services/payment.service'

export interface PaymentQr {
  paymentCode: string
  paymentId: string
  amount: number
  payload: string
  recipient: Pick<PaymentSettings, 'bin' | 'account' | 'holder'>
}

export async function getPaymentQr(order: { id: string; paymentId?: string; amount: number }) {
  const qr = await http.get<PaymentQr>(`/api/payments/orders/${order.id}/qr`)
  if (!qr.paymentCode || !qr.payload || qr.paymentId !== order.paymentId || qr.amount !== order.amount) {
    throw new Error('Khoản thanh toán đã thay đổi. Vui lòng kiểm tra lại đơn hàng.')
  }
  return qr
}

interface QrStatus {
  paymentId: string
  status: 'pending' | 'confirmed' | 'voided'
  review: boolean
}

export const getPaymentStatus = (id: string) => http.get<QrStatus>(`/api/payments/orders/${id}/status`)
