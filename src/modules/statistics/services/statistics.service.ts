import type { PaymentMethod } from '@/modules/orders/types/orders.types'
import { http } from '@/lib/http'
import type { Period } from '@/modules/statistics/utils/revenue'

export interface RevenueBucket {
  day: string
  hour: number
  channel: string
  orders: number
  revenue: number
  discount: number
  profit: number
}

export interface RevenueReport {
  from: string
  to: string
  previous: { revenue: number; orders: number }
  paymentMethods: { method: Exclude<PaymentMethod, 'points'>; revenue: number }[]
  buckets: RevenueBucket[]
  products: { id: string; name: string; barcode: string | null; image: string | null; revenue: number }[]
  stores: { id: string; name: string }[]
}

export interface ReportQuery {
  period: Period
  date: string
  endDate?: string
  channel?: string
  storeId?: string
}

export const statisticsService = {
  report: (params: ReportQuery) => http.get<RevenueReport>('/api/statistics/revenue/report', { params: { ...params } }),
}
