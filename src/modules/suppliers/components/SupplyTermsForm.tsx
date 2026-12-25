import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Field, NumberInput } from '@/components/ui/FormField'
import { Modal } from '@/components/ui/Modal'
import { Switch } from '@/components/ui/Switch'
import { formatCurrency } from '@/lib/format'
import type { SuppliedProduct, SupplyTerms } from '@/modules/suppliers/services/supplierCatalog.service'

interface Props {
  item: SuppliedProduct
  saving: boolean
  onSave: (terms: SupplyTerms) => void
  onClose: () => void
}

export function SupplyTermsForm({ item, saving, onSave, onClose }: Props) {
  const { unitCost, packSize, minOrderQty, isPreferred, isActive } = item
  const [terms, set] = useState({ unitCost, packSize, minOrderQty, isPreferred, isActive })
  const [cartonPrice, setCartonPrice] = useState<number | null>(null)
  const perCarton = cartonPrice !== null && terms.packSize > 1
  const price = perCarton ? Math.round(cartonPrice / terms.packSize) : terms.unitCost
  const valid =
    terms.packSize >= 1 &&
    terms.packSize <= 1000 &&
    terms.minOrderQty >= 1 &&
    terms.minOrderQty <= 1000000 &&
    price >= 0 &&
    price <= 1000000000 &&
    (!perCarton || Number.isSafeInteger(cartonPrice))

  return (
    <Modal
      open
      title="Điều kiện cung cấp"
      description={item.name}
      onClose={onClose}
      footer={
        <Button loading={saving} disabled={!valid} onClick={() => onSave({ ...terms, unitCost: price })}>
          Lưu thay đổi
        </Button>
      }
    >
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <Field label={`Số ${item.unit} mỗi thùng`} required>
            <NumberInput value={terms.packSize} onChange={(packSize) => {
              if (packSize === 1 && perCarton) {
                setCartonPrice(null)
                set({ ...terms, packSize, unitCost: price })
              } else set({ ...terms, packSize })
            }} />
          </Field>
          <Field label={`Đặt tối thiểu (${item.unit})`} required>
            <NumberInput value={terms.minOrderQty} onChange={(minOrderQty) => set({ ...terms, minOrderQty })} />
          </Field>
        </div>
        {terms.packSize > 1 && (
          <div className="flex gap-2">
            <Button size="sm" variant={perCarton ? 'outline' : undefined} onClick={() => {
              set({ ...terms, unitCost: price })
              setCartonPrice(null)
            }}>Theo {item.unit.toLowerCase()}</Button>
            <Button size="sm" variant={perCarton ? undefined : 'outline'} onClick={() => {
              if (!perCarton) setCartonPrice(price * terms.packSize)
            }}>Theo thùng</Button>
          </div>
        )}
        <Field label={`Giá nhập mỗi ${perCarton ? 'thùng' : item.unit.toLowerCase()}`} required>
          <NumberInput value={perCarton ? cartonPrice : terms.unitCost} suffix="đ" onChange={(v) =>
            perCarton ? setCartonPrice(v) : set({ ...terms, unitCost: v })
          } />
        </Field>
        {valid && <div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
          <p className="font-semibold text-slate-900">
            {formatCurrency(price)}/{item.unit}
            {terms.packSize > 1 && ` | ${formatCurrency(price * terms.packSize)}/thùng (${terms.packSize} ${item.unit})`}
          </p>
          {perCarton && price * terms.packSize !== cartonPrice && <p>Giá mỗi đơn vị được làm tròn đến đồng.</p>}
          <p className="mt-1">Giá vốn lấy theo nhà cung cấp ưu tiên, sau đó đến giá nhập thấp nhất.</p>
          {price > item.price && <p className="mt-1 text-amber-700">Giá nhập vượt giá bán {formatCurrency(item.price)}/{item.unit}. Kiểm tra lại đơn vị giá.</p>}
        </div>}
        {!valid && (
          <p className="text-xs text-rose-600">Quy cách 1–1.000, số lượng 1–1.000.000, giá nhập tối đa 1 tỷ đồng.</p>
        )}
        <div className="flex justify-between text-sm">
          Đang cung cấp
          <Switch
            label="Đang cung cấp"
            checked={terms.isActive}
            onChange={(isActive) => set({ ...terms, isActive, isPreferred: isActive && terms.isPreferred })}
          />
        </div>
        {terms.isActive && (
          <div className="flex justify-between text-sm">
            Nhà cung cấp ưu tiên
            <Switch
              label="Ưu tiên"
              checked={terms.isPreferred}
              onChange={(isPreferred) => set({ ...terms, isPreferred })}
            />
          </div>
        )}
        {terms.isPreferred && (
          <p className="text-xs text-slate-500">Lựa chọn này thay thế nhà cung cấp ưu tiên trước đó của sản phẩm.</p>
        )}
      </div>
    </Modal>
  )
}
