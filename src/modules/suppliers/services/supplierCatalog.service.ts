import { http } from '@/lib/http'
import type { Product } from '@/modules/sales/types/sales.types'

export interface SupplyTerms {
  unitCost: number
  minOrderQty: number
  packSize: number
  isPreferred: boolean
  isActive: boolean
}

export type SuppliedProduct = Product & SupplyTerms
const path = (id: string) => '/api/suppliers/' + id + '/products'

export const supplierCatalog = {
  list: (id: string) => http.get<SuppliedProduct[]>(path(id)),
  add: (id: string, items: (SupplyTerms & { productId: string })[]) => http.post(path(id), { items }),
  update: (id: string, productId: string, terms: SupplyTerms) => http.patch(path(id) + '/' + productId, terms),
  remove: (id: string, productId: string) => http.delete(path(id) + '/' + productId),
}
