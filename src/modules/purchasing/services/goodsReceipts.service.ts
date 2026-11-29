import { http } from '@/lib/http'
import type { GoodsReceipt } from '@/modules/purchasing/types/purchasing.types'

interface ReceiptParams {
  page: number
  pageSize: number
  keyword?: string
  supplierId?: string
  poId?: string
  from?: string
  to?: string
}

export interface ReceiptRow extends Pick<GoodsReceipt, 'id' | 'code' | 'receivedAt' | 'receivedBy' | 'value'> {
  poId: string
  poCode: string
  supplierId: string
  supplierName: string
}

type ReceiptDetail = GoodsReceipt & {
  grossValue: number
  discount: number
  packageCount: number
  packagingOk: boolean
  deliveredBy: string | null
}

const base = '/api/goods-receipts'

export const goodsReceiptsService = {
  list: (params: ReceiptParams) =>
    http.get<{ items: ReceiptRow[]; total: number; page: number; pageSize: number }>(base, { params: { ...params } }),
  detail: (id: string) => http.get<ReceiptDetail>(`${base}/${encodeURIComponent(id)}`),
}
