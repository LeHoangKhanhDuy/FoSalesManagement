import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { formatCurrency } from '@/lib/format'
import { errorMessage } from '@/lib/http'
import { purchasingService, type Suggestion } from '@/modules/purchasing/services/purchasing.service'

interface Props {
  groups: Suggestion[][]
  onClose: (completed?: boolean) => void
  onSaved: (supplierId: string) => void
  onEdit: (items: Suggestion[]) => void
}

export function LowStockOrders({ groups, onClose, onSaved, onEdit }: Props) {
  const [saving, setSaving] = useState(false)
  const save = async () => {
    setSaving(true)
    try {
      for (const items of groups) {
        const supplierId = items[0].supplierId
        await purchasingService.savePurchaseOrder(
          null,
          {
            supplierId,
            expectedDate: new Date(Date.now() + 86400000),
            items,
            discount: 0,
            note: '',
          },
          false,
        )
        onSaved(supplierId)
      }
      toast.success('Đã tạo ' + groups.length + ' đơn nháp')
      onClose(true)
    } catch (e) {
      toast.error(errorMessage(e))
    } finally {
      setSaving(false)
    }
  }
  return (
    <Modal
      open
      title="Đơn theo nhà cung cấp"
      onClose={() => !saving && onClose()}
      description="Hệ thống tạo một đơn nháp cho mỗi nhà cung cấp. Bạn có thể chỉnh sửa trước khi đặt hàng."
      footer={
        <Button loading={saving} onClick={save}>
          Tạo {groups.length} đơn nháp
        </Button>
      }
    >
      <div className="max-h-[55vh] space-y-3 overflow-y-auto">
        {groups.map((items) => (
          <section key={items[0].supplierId} className="rounded-lg border border-slate-200 p-3 text-sm">
            <div className="mb-2 flex items-center justify-between gap-2">
              <h3 className="font-semibold text-slate-900">{items[0].supplierName}</h3>
              <Button variant="outline" size="sm" disabled={saving} onClick={() => onEdit(items)}>
                Đặt riêng
              </Button>
            </div>
            {items.map((item) => (
              <div key={item.productId} className="flex justify-between gap-3 py-1 text-xs text-slate-600">
                <span>{item.name}</span>
                <span className="shrink-0">
                  {item.orderedQty} × {formatCurrency(item.unitCost)}
                </span>
              </div>
            ))}
            <p className="mt-2 text-right font-bold">
              {formatCurrency(items.reduce((sum, i) => sum + i.orderedQty * i.unitCost, 0))}
            </p>
          </section>
        ))}
      </div>
    </Modal>
  )
}
