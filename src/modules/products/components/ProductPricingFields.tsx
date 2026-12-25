import { useAuth } from '@/modules/auth/hooks/useAuth'
import { Field, inputClass, NumberInput } from '@/components/ui/FormField'
import { cn } from '@/lib/cn'
import { formatCurrency, formatNumber } from '@/lib/format'
import type { SetProductField } from '@/modules/products/hooks/useProductForm'
import type { ProductFormErrors, ProductFormValues } from '@/modules/products/types/products.types'
import { calcMargin } from '@/modules/products/utils/products.utils'

interface ProductPricingFieldsProps {
  values: ProductFormValues
  errors: ProductFormErrors
  set: SetProductField
  isEdit: boolean
  unit?: string
}

export function ProductPricingFields({ values, errors, set, isEdit, unit }: ProductPricingFieldsProps) {
  const { user } = useAuth()
  const margin = calcMargin(values.price, values.costPrice ?? undefined)
  const profit = values.price && values.costPrice !== null ? values.price - values.costPrice : null
  const discount = values.originalPrice > values.price && values.price > 0 ? Math.round((1 - values.price / values.originalPrice) * 100) : null

  return (
    <>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Giá bán" required error={errors.price}>
          <NumberInput value={values.price} onChange={(v) => set('price', v)} error={errors.price} suffix="đ" />
        </Field>
        <Field label="Giá gốc (trước KM)" error={errors.originalPrice}>
          <NumberInput
            value={values.originalPrice}
            onChange={(v) => set('originalPrice', v)}
            error={errors.originalPrice}
            placeholder="Không có"
            suffix="đ"
          />
        </Field>
        <Field label={unit ? `Giá vốn / ${unit}` : 'Giá vốn'} required={!isEdit} error={errors.costPrice}>
          <div className="relative">
            <input aria-label="Giá vốn" aria-required={!isEdit} inputMode="numeric" placeholder="Nhập giá vốn"
              value={values.costPrice === null ? '' : formatNumber(values.costPrice)}
              onChange={(event) => {
                const digits = event.target.value.replace(/\D/g, '')
                set('costPrice', digits ? Number(digits) : null)
              }}
              className={cn(inputClass(errors.costPrice), 'pr-8 text-right font-semibold')}
            />
            <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-sm text-slate-400">đ</span>
          </div>
        </Field>
        {user?.storeId ? <Field label={isEdit ? 'Tồn kho' : 'Tồn kho ban đầu'} hint={isEdit ? 'Thay đổi sẽ ghi phiếu điều chỉnh' : undefined}>
          <NumberInput value={values.stock} onChange={(v) => set('stock', v)} />
        </Field> : <p className="text-xs text-slate-500">Tạo cửa hàng để nhập tồn kho.</p>}
        <Field label="Tồn tối thiểu" hint="Cảnh báo sắp hết khi ≤ mức này">
          <NumberInput value={values.minStock} onChange={(v) => set('minStock', v)} />
        </Field>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 rounded-lg bg-slate-50 px-4 py-3 text-xs text-slate-500">
        <span>
          Lợi nhuận/đơn vị:{' '}
          <span className={cn('font-bold', profit !== null && profit < 0 ? 'text-rose-500' : 'text-slate-800')}>
            {profit !== null ? formatCurrency(profit) : '—'}
          </span>
        </span>
        <span>
          Tỷ suất lãi:{' '}
          <span className={cn('font-bold', margin !== null && margin < 15 ? 'text-amber-600' : 'text-primary-700')}>
            {margin !== null ? `${margin}%` : '—'}
          </span>
        </span>
        {discount !== null && (
          <span>
            Đang giảm: <span className="font-bold text-rose-500">{discount}%</span>
          </span>
        )}
      </div>
    </>
  )
}
