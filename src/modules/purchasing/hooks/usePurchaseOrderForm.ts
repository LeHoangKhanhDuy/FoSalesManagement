import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import type { PurchaseOrderFormValues, PurchaseOrderItem} from '@/modules/purchasing/types/purchasing.types'
import type { SupplierOption } from '@/modules/suppliers/types/suppliers.types'
import type { PoFormState } from '@/modules/purchasing/hooks/usePurchaseOrders'
import { calcPoTotals, productToPoItem } from '@/modules/purchasing/utils/purchasing.utils'
import type { Product } from '@/modules/sales/types/sales.types'
import { purchasingService } from '@/modules/purchasing/services/purchasing.service'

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

  const validate = (v: PurchaseOrderFormValues): Errors => {
    const e: Errors = {}
    if (!v.supplierId) e.supplierId = 'Vui lòng chọn nhà cung cấp'
    if (!v.expectedDate) e.expectedDate = 'Chọn ngày giao dự kiến'
    if (!v.items.length) e.items = 'Thêm ít nhất 1 sản phẩm'
    else if (v.items.some((i) => i.orderedQty <= 0)) e.items = 'Số lượng đặt phải lớn hơn 0'
    return e
  }

  const errors = useMemo(() => (submitted ? validate(values) : {}), [submitted, values])
  const totals = useMemo(() => calcPoTotals(values.items, values.discount), [values.items, values.discount])
  const supplier = suppliers.find((s) => s.id === values.supplierId)

  const set = <K extends keyof PurchaseOrderFormValues>(key: K, value: PurchaseOrderFormValues[K]) => setValues((v) => ({ ...v, [key]: value }))

  const addProduct = (p: Product) => {
    const exists = values.items.find((i) => i.productId === p.id)
    if (exists) {
      updateItem(p.id, { orderedQty: exists.orderedQty + Math.max(1, exists.packSize) })
      toast.info(`Đã tăng số lượng ${p.name}`)
      return
    }
    setValues((v) => ({ ...v, items: [...v.items, productToPoItem(p)] }))
  }

  const addLowStock = async () => {
    const supplierId = values.supplierId
    try {
      const items = await purchasingService.suggestions(supplierId || undefined)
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

  return { values, errors, totals, supplier, set, addProduct, addLowStock, updateItem, removeItem, submit }
}
