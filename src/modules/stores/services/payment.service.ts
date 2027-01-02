import { http } from '@/lib/http'

export interface PaymentSettings {
  bin: string
  account: string
  holder: string
  greeting: string
  background: string
}

interface StorePayment {
  paymentMethods: string[]
  sepayReady: boolean
  name: string
  paymentSettings: PaymentSettings | null
}

const path = '/api/stores/current/payment'

export const paymentService = {
  get: () => http.get<StorePayment>(path),
  forStore: (storeId: string) => http.get<StorePayment>(path, { params: { storeId } }),
  save: (storeId: string, data: PaymentSettings) => http.patch<StorePayment>(path, data, { params: { storeId } }),
}
