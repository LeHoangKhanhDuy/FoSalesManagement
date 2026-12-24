import { splitQuantity } from '@/modules/purchasing/utils/quantity'
import { http } from '@/lib/http'
import type { GoodsReceipt, PurchaseOrder, PurchaseOrderFormValues, PurchaseOrderItem, PurchaseOrderRow, PurchaseTab, ReceivingDraft } from '@/modules/purchasing/types/purchasing.types'

const base = '/api/purchase-orders'
const byId = (id: string) => base + '/' + encodeURIComponent(id)
interface ListParams {
  page: number
  pageSize: number
  tab: PurchaseTab
  keyword?: string
  supplierId?: string
  from?: string
  to?: string
  receivingOnly?: boolean
  overdue?: boolean
}
interface ListResult {
  items: PurchaseOrderRow[]
  total: number
  page: number
  pageSize: number
  tabCounts: Record<PurchaseTab, number>
}

export const localDate = (date: Date) => [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-')

export const purchasingService = {
  scanDeliveryNote: (code: string, signal?: AbortSignal) => http.get<PurchaseOrder>(base + '/receiving/scan/' + encodeURIComponent(code), { signal }),
  list: (params: ListParams) => http.get<ListResult>(base, { params: { ...params } }),
  summary: () => http.get<Record<'open' | 'overdue' | 'receiving' | 'draft', number>>(base + '/summary'),
  orderProducts: (params: {page:number;limit:number;scope:string;keyword:string}) =>
    http.get<{items: OrderProduct[]; total:number}>(base + '/order-products', { params }),
  suggestions: (supplierId?: string) => http.get<Suggestion[]>(base + '/suggestions', { params: { supplierId, limit: 100 } }),
  detail: (id: string) => http.get<PurchaseOrder>(byId(id)),
  savePurchaseOrder: (id: string | null, values: PurchaseOrderFormValues, place: boolean) => {
    const body = {
      supplierId: values.supplierId, expectedDate: values.expectedDate && localDate(values.expectedDate),
      items: values.items.map(({ productId, orderedQty, unitCost, packSize }) => ({ productId, orderedQty, unitCost, packSize })),
      discount: values.discount, note: values.note.trim(),
    }
    return id ? http.patch<PurchaseOrder>(byId(id), body) : http.post<PurchaseOrder>(base, { ...body, place })
  },
  bindDeliveryNote: (id: string, supplierDocNo: string) => http.put<PurchaseOrder>(byId(id) + '/delivery-note', { supplierDocNo }),
  placeOrder: (id: string) => http.post<PurchaseOrder>(byId(id) + '/place'),
  cancelOrder: (id: string, reason: string) => http.post<PurchaseOrder>(byId(id) + '/cancel', { reason }),
  saveReceivingDraft: (id: string, draft: ReceivingDraft, version: number, takeover = false) =>
    http.put<{ order: PurchaseOrderRow; version: number }>(byId(id) + '/receiving', draft, { headers: { 'If-Match': String(version) }, params: { takeover: takeover || undefined } }),
  discard: (id: string, version: number) => http.delete<PurchaseOrder>(byId(id) + '/receiving', { headers: { 'If-Match': String(version) } }),
  completeReceiving: (id: string, draft: ReceivingDraft, key: string, version: number) => {
    const lines = draft.lines.map(({ productId, scannedQty, packSize, damagedQty, unitCost, extra, shortageAction, excessAction, expiryDate, lotNo, damageImageUrl }) => ({
      productId, scannedQty, damagedQty, unitCost, extra, shortageAction, excessAction,
      ...(!extra && packSize > 1 && splitQuantity(scannedQty, packSize)),
      damageImageUrl,
      expiryDate: expiryDate ? localDate(new Date(expiryDate)) : undefined, lotNo: lotNo || undefined,
    }))
    return http.post<{ order: PurchaseOrder; receipt: GoodsReceipt }>(byId(id) + '/receive', {
      checkIn: draft.checkIn, lines, note: draft.note, approvedBy: draft.approvedBy || undefined,
    }, { headers: { 'Idempotency-Key': key, 'If-Match': String(version) } })
  },
}

export type Suggestion = PurchaseOrderItem & { supplierId: string; supplierName: string; stock: number; minStock: number; isPreferred: boolean }

export type OrderProduct = Suggestion | (Omit<Suggestion, 'supplierId' | 'supplierName' | 'unitCost' | 'packSize'> & {
  supplierId: null
  supplierName: null
  unitCost: null
  packSize: null
})
