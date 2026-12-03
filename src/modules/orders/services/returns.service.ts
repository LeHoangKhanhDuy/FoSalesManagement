import { http } from '@/lib/http'
import type { Paginated } from '@/types/common'
import type { OrderReturn } from '@/modules/orders/types/orders.types'

export type RestockStatus = 'all' | 'partial' | 'none'

interface ReturnReceipt extends OrderReturn {
  restockStatus: RestockStatus | null
  orderCode: string
  orderCreatedAt: string
  customer: { name: string; phone: string | null } | null
  createdBy: string
  approvedBy: string | null
  note: string | null
  cashRefund: number
  pointsRefunded: number
  pointsRevoked: number
  refundMethodLabel: string
  refundReference: string | null
}

export interface ReturnSummary extends ReturnReceipt {
  itemCount: number
}

interface ReturnDetail extends ReturnReceipt {
  store: { name: string }
  lines: {
    orderLineId: string
    name: string
    barcode: string | null
    image: string | null
    categoryId: string | null
    unit: string
    price: number
    quantity: number
    refundAmount: number
    restock: boolean
  }[]
}

interface ReturnFilters {
  page: number
  pageSize: number
  keyword?: string
  from?: string
  to?: string
}

const base = '/api/returns'
export const returnsService = {
  list: (params: ReturnFilters) => http.get<Paginated<ReturnSummary>>(base, { params: { ...params } }),
  detail: (id: string) => http.get<ReturnDetail>(`${base}/${encodeURIComponent(id)}`),
}
