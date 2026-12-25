import { useRef } from 'react'
import { useQuery } from '@/hooks/useQuery'
import { RetryButton } from '@/components/common/RetryButton'
import { productsService } from '@/modules/products/services/products.service'
import { Button } from '@/components/ui/Button'
import { Drawer } from '@/components/ui/Drawer'
import { useLastValue } from '@/hooks/useLastValue'
import { FormSection } from '@/components/ui/FormField'
import { ProductBasicFields } from '@/modules/products/components/ProductBasicFields'
import { ProductImageField } from '@/modules/products/components/ProductImageField'
import { ProductOptionFields } from '@/modules/products/components/ProductOptionFields'
import { ProductPricingFields } from '@/modules/products/components/ProductPricingFields'
import { useProductForm, type ProductServerError } from '@/modules/products/hooks/useProductForm'
import type { ProductFormMode, ProductFormValues, UnitOption } from '@/modules/products/types/products.types'
import type { Category } from '@/modules/sales/types/sales.types'

interface ProductFormDrawerProps {
  state: ProductFormMode | null
  categories: Category[]
  units: UnitOption[]
  unitIdByName: (name: string) => string | undefined
  serverError: ProductServerError | null
  saving: boolean
  onClose: () => void
  onSubmit: (values: ProductFormValues, initial: ProductFormValues) => void
}

export function ProductFormDrawer({ state: openState, ...props }: ProductFormDrawerProps) {
  const state = useLastValue(openState)
  const session = useRef({ count: 0, open: false })
  if (openState && !session.current.open) session.current.count += 1
  session.current.open = !!openState
  if (!state) return null
  const key = `${session.current.count}-${state.mode === 'create' ? 'create' : `${state.mode}-${state.product.id}`}`
  if (state.mode !== 'create') {
    return <ExistingProductForm key={key} productId={state.product.id} mode={state.mode} open={!!openState} {...props} />
  }
  return <ProductFormContent key={key} state={state} open={!!openState} {...props} />
}

function ExistingProductForm({ productId, mode, open, ...props }: Omit<ProductFormDrawerProps, 'state'> & {
  productId: string
  mode: 'edit' | 'duplicate'
  open: boolean
}) {
  const detail = useQuery(productsService.get, productId, { enabled: open, errorText: 'Không tải được chi tiết sản phẩm' })
  if (detail.data) return <ProductFormContent state={{ mode, product: detail.data }} open={open} {...props} />
  return (
    <Drawer open={open} onClose={props.onClose} title="Chi tiết sản phẩm" className="max-w-[600px]">
      {detail.error ? (
        <div role="alert" className="flex items-center justify-between gap-3 text-sm text-rose-600">
          {detail.error}<RetryButton onClick={detail.reload} />
        </div>
      ) : <p role="status" className="text-sm text-slate-500">Đang tải sản phẩm…</p>}
    </Drawer>
  )
}

function ProductFormContent({
  state,
  open,
  categories,
  units,
  unitIdByName,
  serverError,
  saving,
  onClose,
  onSubmit,
}: ProductFormDrawerProps & { state: ProductFormMode; open: boolean }) {
  const { values, errors, set, submit, isEdit, title, description, submitLabel } = useProductForm(state, unitIdByName, serverError, onSubmit)

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={title}
      description={description}
      className="max-w-[600px]"
      footer={
        <div className="ml-auto flex gap-2">
          <Button variant="outline" onClick={onClose} disabled={saving}>
            Hủy
          </Button>
          <Button onClick={submit} loading={saving} className="min-w-32">
            {submitLabel}
          </Button>
        </div>
      }
    >
      <form
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
      >
        <FormSection title={isEdit ? 'Hình ảnh' : 'Hình ảnh *'}>
          <ProductImageField values={values} errors={errors} set={set} />
        </FormSection>
        <FormSection title="Thông tin cơ bản">
          <ProductBasicFields requireBarcode={!isEdit} values={values} errors={errors} set={set} categories={categories} units={units} />
        </FormSection>
        <FormSection title="Giá & tồn kho">
          <ProductPricingFields values={values} errors={errors} set={set} isEdit={isEdit} unit={units.find((u) => u.id === values.unitId)?.name} />
        </FormSection>
        <FormSection title="Tùy chọn">
          <ProductOptionFields values={values} set={set} />
        </FormSection>
        <FormSection title="Mô tả">
          <textarea
            value={values.description}
            onChange={(e) => set('description', e.target.value)}
            rows={3}
            maxLength={1000}
            placeholder="Thông tin thêm về sản phẩm (không bắt buộc)"
            className="w-full resize-none rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none placeholder:text-slate-400 focus:border-primary-500 focus:ring-4 focus:ring-primary-100"
          />
        </FormSection>
        <button type="submit" className="hidden" />
      </form>
    </Drawer>
  )
}
