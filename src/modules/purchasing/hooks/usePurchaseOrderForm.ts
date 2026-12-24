import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import type { PurchaseOrderFormValues, PurchaseOrderItem} from '@/modules/purchasing/types/purchasing.types'
import type { SupplierOption } from '@/modules/suppliers/types/suppliers.types'
import type { PoFormState } from '@/modules/purchasing/hooks/usePurchaseOrders'
import { calcPoTotals, productToPoItem } from '@/modules/purchasing/utils/purchasing.utils'
import type { Product } from '@/modules/sales/types/sales.types'
import { purchasingService } from '@/modules/purchasing/services/purchasing.service'
import { supplierCatalog } from '@/modules/suppliers/services/supplierCatalog.service'
import { useQuery } from '@/hooks/useQuery'

type Errors = Partial<Record<'supplierId' | 'expectedDate' | 'items', string>>

export function usePurchaseOrderForm(state: NonNullable<PoFormState>, suppliers: SupplierOption[], onSubmit: (v: PurchaseOrderFormValues, place: boolean) => void) {
  const [values, setValues] = useState<PurchaseOrderFormValues>(() => {
    if (state.mode === 'edit') {
      const o = state.order
      return { supplierId: o.supplierId, expectedDate: new Date(o.expectedDate), items: structuredClone(o.items), discount: o.discount, note: o.note ?? '' }
    }
    const tomorrow = new Date(Date.now() + 86_400_000)
    return { supplierId: state.supplierId ?? '', expectedDate: tomorrow, items: state.items ?? [], discount: 0, note: '' }
  })
  const [submitted, setSubmitted] = useState(false)
  const [pendingSupplier, setPendingSupplier] = useState('')
  const catalog = useQuery(async (id: string) => ({ id, items: await supplierCatalog.list(id) }), values.supplierId, { enabled: !!values.supplierId })
  const products = useMemo(() => catalog.data?.id === values.supplierId && !catalog.error
    ? catalog.data.items.filter((p) => p.isActive && p.status === 'active') : [], [catalog.data, catalog.error, values.supplierId])
  const terms = useMemo(() => new Map(products.map((p) => [p.id, p])), [products])

  const selectSupplier = (id: string, confirmed = false) => {
    if (id === values.supplierId) return
    if (values.items.length && !confirmed) return setPendingSupplier(id)
    setPendingSupplier('')
    setSubmitted(false)
    setValues((v) => ({ ...v, supplierId: id, items: [], discount: 0 }))
  }

  const validate = (v: PurchaseOrderFormValues): Errors => {
    const e: Errors = {}
    if (!v.supplierId) e.supplierId = 'Vui lòng chọn nhà cung cấp'
    if (!v.expectedDate) e.expectedDate = 'Chọn ngày giao dự kiến'
    if (!v.items.length) e.items = 'Thêm ít nhất 1 sản phẩm'
    else if (v.items.some((i) => i.orderedQty <= 0)) e.items = 'Số lượng đặt phải lớn hơn 0'
    for (const item of v.items) {
      const link = terms.get(item.productId)
      if (!link) e.items = item.name + ' không còn được cung cấp. Vui lòng xóa khỏi đơn.'
      else if (item.orderedQty < link.minOrderQty) e.items = item.name + ' cần đặt tối thiểu ' + link.minOrderQty + ' ' + item.unit
      if (e.items) break
    }
    return e
  }

  const errors: Errors = submitted ? validate(values) : {}
  const totals = useMemo(() => calcPoTotals(values.items, values.discount), [values.items, values.discount])
  const supplier = suppliers.find((s) => s.id === values.supplierId)

  const set = <K extends keyof PurchaseOrderFormValues>(key: K, value: PurchaseOrderFormValues[K]) => setValues((v) => ({ ...v, [key]: value }))

  const addProduct = (p: Product) => {
    const link = terms.get(p.id)
    if (!link) return
    const exists = values.items.find((i) => i.productId === p.id)
    if (exists) {
      updateItem(p.id, { orderedQty: exists.orderedQty + Math.max(1, exists.packSize) })
      toast.info(`Đã tăng số lượng ${p.name}`)
      return
    }
    const qty = Math.ceil(link.minOrderQty / link.packSize) * link.packSize
    const item = { ...productToPoItem(p, qty), packSize: link.packSize, unitCost: link.unitCost }
    setValues((v) => ({ ...v, items: [...v.items, item] }))
  }

  const addLowStock = async () => {
    const supplierId = values.supplierId
    try {
      if (!supplierId) return
      const items = await purchasingService.suggestions(supplierId)
      setValues((v) => v.supplierId !== supplierId ? v : { ...v, items: [...v.items, ...items.filter((i) => !v.items.some((x) => x.productId === i.productId))] })
      if (!items.length) toast.info('Không có sản phẩm cần đặt thêm')
    } catch { toast.error('Không tải được gợi ý đặt hàng') }
  }

  const updateItem = (productId: string, patch: Partial<PurchaseOrderItem>) =>
    setValues((v) => ({ ...v, items: v.items.map((i) => (i.productId === productId ? { ...i, ...patch } : i)) }))

  const removeItem = (productId: string) => setValues((v) => ({ ...v, items: v.items.filter((i) => i.productId !== productId) }))

  const submit = (place: boolean) => {
    setSubmitted(true)
    if (Object.keys(validate(values)).length) return
    onSubmit(values, place)
  }

  return { values, errors, totals, supplier, set, addProduct, addLowStock, updateItem, removeItem, submit,
    products, pendingSupplier, setPendingSupplier, selectSupplier, catalog }
}
