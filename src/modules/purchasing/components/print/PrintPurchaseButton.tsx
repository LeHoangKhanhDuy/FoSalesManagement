import { useState } from 'react'
import { createPortal, flushSync } from 'react-dom'
import { Printer } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { OrderQuantity } from '@/modules/purchasing/components/OrderQuantity'
import { errorMessage } from '@/lib/http'
import { purchasingService } from '@/modules/purchasing/services/purchasing.service'
import type { GoodsReceipt, PurchaseOrder } from '@/modules/purchasing/types/purchasing.types'
import { PurchaseSlip } from '@/modules/purchasing/components/print/PurchaseSlip'
import { receiptLines, type PrintLine } from '@/modules/purchasing/components/print/receiptLines'

type Props =
  | { order: PurchaseOrder; orderId?: never; receipt?: GoodsReceipt }
  | { orderId: string; order?: never; receipt: GoodsReceipt }

export function PrintPurchaseButton({ order, orderId, receipt }: Props) {
  const [source, setSource] = useState<PurchaseOrder>()
  const [lines, setLines] = useState<PrintLine[]>([])
  const [loading, setLoading] = useState(false)
  const [job, setJob] = useState<{ order: PurchaseOrder; receipt?: GoodsReceipt; lines: PrintLine[] }>()
  const print = (po: PurchaseOrder, slip?: GoodsReceipt) => {
    flushSync(() => setJob({ order: po, receipt: slip, lines: slip ? receiptLines(po, slip) : lines }))
    try {
      window.print()
    } finally {
      setJob(undefined)
    }
  }
  const open = async () => {
    setLoading(true)
    try {
      const po = order ?? (await purchasingService.detail(orderId))
      if (receipt) return print(po, receipt)
      if (po.receipts.length === 1 && po.status === 'completed') return print(po, po.receipts[0])
      setLines(receiptLines(po))
      setSource(po)
    } catch (e) {
      toast.error(errorMessage(e))
    } finally {
      setLoading(false)
    }
  }
  const pending = source && ['ordered', 'receiving', 'partial'].includes(source.status)
  return (
    <>
      <Button variant="outline" loading={loading} leftIcon={<Printer className="size-4" />} onClick={open}>
        In phiếu nhập
      </Button>
      {source && (
        <Modal
          open
          title="In phiếu nhập"
          onClose={() => setSource(undefined)}
          footer={pending && <Button onClick={() => print(source)}>In lần giao này</Button>}
        >
          <div className="max-h-[55vh] space-y-3 overflow-y-auto text-sm">
            {source.receipts.map((r) => (
              <Button key={r.id} variant="outline" className="w-full" onClick={() => print(source, r)}>
                In phiếu {r.code}
              </Button>
            ))}
            {pending && (
              <>
                <p className="text-slate-500">
                  Nhập số lượng giao lần này theo thùng và hàng lẻ. Thay đổi chỉ áp dụng cho bản in, không cập nhật tồn kho.
                </p>
                {lines.map((line, index) => (
                  <div key={line.productId} className="flex items-center justify-between gap-3">
                    <span>
                      {line.name}
                      <span className="block text-xs text-slate-500">
                        Đặt {line.orderedQty} {line.unit}
                        {line.packSize > 1 && ' | ' + line.packSize + ' ' + line.unit + '/thùng'}
                      </span>
                    </span>
                    <div className="w-52 shrink-0">
                      <OrderQuantity
                        value={line.delivered}
                        unit={line.unit} packSize={line.packSize}
                        onChange={(delivered) =>
                          setLines((prev) => prev.map((row, i) => (index === i ? { ...row, delivered } : row)))
                        }
                      />
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>
        </Modal>
      )}
      {job && createPortal(<PurchaseSlip {...job} />, document.body)}
    </>
  )
}
