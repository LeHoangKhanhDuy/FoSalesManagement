import type { GoodsReceipt, PurchaseOrder } from '@/modules/purchasing/types/purchasing.types'

export function receiptLines(order: PurchaseOrder, receipt?: GoodsReceipt) {
  const products = new Map(order.items.map((item) => [item.productId, item]))
  if (receipt)
    return receipt.lines.map((line) => {
      const product = products.get(line.productId)
      return {
        ...line,
        packSize: product?.packSize ?? 1,
        orderedQty: product?.orderedQty ?? 0,
        delivered: line.scannedQty,
        accepted: line.acceptedQty,
      }
    })
  const counts = new Map(order.draftReceipt?.lines.map((line) => [line.productId, line.scannedQty]))
  return order.items.map((item) => ({
    ...item,
    delivered: counts.get(item.productId) ?? 0,
    accepted: null,
  }))
}

export type PrintLine = ReturnType<typeof receiptLines>[number]

export function printUnits(row: PrintLine) {
  const size = Math.max(1, row.packSize)
  const cartons =
    size > 1 && row.orderedQty % size === 0 && row.delivered % size === 0 && (row.accepted ?? 0) % size === 0
  const factor = cartons ? size : 1
  return {
    unit: cartons ? 'Thùng' : row.unit,
    ordered: row.orderedQty / factor,
    delivered: row.delivered / factor,
    accepted: row.accepted === null ? null : row.accepted / factor,
    cost: row.unitCost * factor,
    amount: (row.accepted ?? row.delivered) * row.unitCost,
  }
}
