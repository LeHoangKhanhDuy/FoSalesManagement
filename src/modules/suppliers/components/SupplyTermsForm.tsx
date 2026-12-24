import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Field, NumberInput } from '@/components/ui/FormField'
import { Modal } from '@/components/ui/Modal'
import { Switch } from '@/components/ui/Switch'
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
  const valid =
    terms.packSize >= 1 &&
    terms.packSize <= 1000 &&
    terms.minOrderQty >= 1 &&
    terms.minOrderQty <= 1000000 &&
    terms.unitCost >= 0 &&
    terms.unitCost <= 1000000000

  return (
    <Modal
      open
      title="Điều kiện cung cấp"
      description={item.name}
      onClose={onClose}
      footer={
        <Button loading={saving} disabled={!valid} onClick={() => onSave(terms)}>
          Lưu thay đổi
        </Button>
      }
    >
      <div className="space-y-4">
        <Field label={`Giá nhập mỗi ${item.unit}`} required>
          <NumberInput value={terms.unitCost} suffix="đ" onChange={(unitCost) => set({ ...terms, unitCost })} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label={`Số ${item.unit} mỗi thùng`} required>
            <NumberInput value={terms.packSize} onChange={(packSize) => set({ ...terms, packSize })} />
          </Field>
          <Field label={`Đặt tối thiểu (${item.unit})`} required>
            <NumberInput value={terms.minOrderQty} onChange={(minOrderQty) => set({ ...terms, minOrderQty })} />
          </Field>
        </div>
        <p className="text-xs text-slate-500">
          {terms.packSize > 1
            ? `1 thùng = ${terms.packSize} ${item.unit}. Có thể đặt cả thùng và hàng lẻ.`
            : 'Nhập 1 khi chỉ cung cấp theo đơn vị sản phẩm.'}
        </p>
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
