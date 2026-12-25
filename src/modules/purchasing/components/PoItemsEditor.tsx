import { QuantityStepper } from '@/modules/purchasing/components/QuantityStepper'
import { PackageOpen, Trash2 } from 'lucide-react'
import { NumberInput } from '@/components/ui/FormField'
import { formatCurrency } from '@/lib/format'
import type { PurchaseOrderItem } from '@/modules/purchasing/types/purchasing.types'
import { ProductThumb } from '@/modules/sales/components/ProductThumb'
import type { Product } from '@/modules/sales/types/sales.types'
import { ProductCode } from '@/components/common/ProductCode'

interface PoItemsEditorProps {
  items: PurchaseOrderItem[]
  products: Product[]
  onUpdate: (productId: string, patch: Partial<PurchaseOrderItem>) => void
  onRemove: (productId: string) => void
}

export function PoItemsEditor({ items, products, onUpdate, onRemove }: PoItemsEditorProps) {
  if (!items.length) {
    return (
      <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-slate-200 py-8 text-center">
        <PackageOpen className="size-8 text-slate-300" />
        <p className="text-sm font-semibold text-slate-600">Chưa có sản phẩm</p>
        <p className="text-xs text-slate-400">Tìm/quét sản phẩm ở trên hoặc bấm “Thêm hàng sắp hết”</p>
      </div>
    )
  }

  return (
    <div className="@container overflow-hidden rounded-lg border border-slate-100">
      <div className="hidden @[700px]:grid grid-cols-[minmax(0,1fr)_268px_106px_100px_32px] gap-2 bg-slate-50 px-3 py-2 text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
        <span>Sản phẩm</span>
        <span className="text-center">SL đặt</span>
        <span className="text-right">Giá nhập lẻ</span>
        <span className="text-right">Thành tiền</span>
        <span />
      </div>
      <ul className="divide-y divide-slate-100">
        {items.map((i) => {
          const stock = products.find((p) => p.id === i.productId)?.stock
          return (
            <li
              key={i.productId}
              className="grid grid-cols-[1fr_auto_32px] @[700px]:grid-cols-[minmax(0,1fr)_268px_106px_100px_32px] items-center gap-2 px-3 py-2.5"
            >
              <div className="col-span-3 flex min-w-0 items-center gap-2.5 @[700px]:col-span-1">
                <ProductThumb
                  categoryId={i.categoryId}
                  image={i.image}
                  fit={i.imageFit}
                  alt={i.name}
                  size="sm"
                  className="size-9"
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-800">{i.name}</p>
                  <ProductCode
                    sku={i.sku}
                    barcode={i.barcode}
                    extra={`Tồn ${stock ?? '—'} ${i.unit.toLowerCase()}`}
                    className="text-[11px]"
                  />
                </div>
              </div>
              <div className="col-span-3 @[700px]:col-span-1">
                <QuantityStepper
                  name={i.name}
                  value={i.orderedQty}
                  packSize={i.packSize}
                  unit={i.unit}
                  onChange={(orderedQty) => onUpdate(i.productId, { orderedQty })}
                />
                {i.packSize > 1 && (
                  <p className="mt-1 text-xs text-slate-500">
                    {i.packSize} {i.unit}/thùng | Tổng {i.orderedQty} {i.unit}
                  </p>
                )}
              </div>
              <label className="min-w-0">
                <span className="text-xs text-slate-500 @[700px]:hidden">Giá nhập lẻ</span>
                <NumberInput
                  value={i.unitCost}
                  onChange={(v) => onUpdate(i.productId, { unitCost: v })}
                  suffix="đ"
                  className="h-9"
                />
              </label>
              <p className="text-right text-sm font-bold text-slate-900">{formatCurrency(i.orderedQty * i.unitCost)}</p>
              <button
                type="button"
                onClick={() => onRemove(i.productId)}
                className="grid size-8 cursor-pointer place-items-center rounded-lg text-slate-300 transition hover:bg-rose-50 hover:text-rose-500"
                aria-label={`Xóa ${i.name}`}
              >
                <Trash2 className="size-4" />
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
