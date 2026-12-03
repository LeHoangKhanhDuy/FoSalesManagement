import { createPortal } from 'react-dom'
import { Printer } from 'lucide-react'
import { DamagePhoto } from '@/modules/purchasing/components/DamagePhotoField'
import { ProductCode } from '@/components/common/ProductCode'
import { Drawer } from '@/components/ui/Drawer'
import { Button } from '@/components/ui/Button'
import { useQuery } from '@/hooks/useQuery'
import { formatCurrency, formatDateTime } from '@/lib/format'
import { goodsReceiptsService, type ReceiptRow } from '../services/goodsReceipts.service'

export function GoodsReceiptDetails({ row, onClose }: { row: ReceiptRow; onClose: () => void }) {
  const { data, loading, error, reload } = useQuery(goodsReceiptsService.detail, row.id)
  const content = data && (
    <section aria-label={`Chi tiết ${data.code}`} className="space-y-3 text-sm">
      <div className="space-y-3 rounded-lg bg-slate-50 p-4">
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {[
            ['Đơn đặt hàng', row.poCode], ['Nhà cung cấp', row.supplierName], ['Ngày nhận', formatDateTime(new Date(data.receivedAt))],
            ['Chứng từ nhà cung cấp', data.supplierDocNo], ['Số kiện', data.packageCount],
            ['Bao bì', data.packagingOk ? 'Nguyên vẹn' : 'Có hư hỏng'],
            ['Người giao', data.deliveredBy], ['Người nhận', data.receivedBy], ['Người duyệt', data.approvedBy],
            ['Giá trị hàng', formatCurrency(data.grossValue)], ['Giảm giá', formatCurrency(data.discount)],
            ['Giá trị nhập', formatCurrency(data.value)],
          ].map(([label, value]) => <div key={label}><dt className="text-xs text-slate-500">{label}</dt><dd>{value ?? '—'}</dd></div>)}
        </dl>
        {data.note && <p>Ghi chú: {data.note}</p>}
      </div>
      <ol aria-label="Sản phẩm đã nhận" className="space-y-2">
        {data.lines.map((line, index) => (
          <li key={`${line.productId}-${index}`} className="flex items-start gap-3 break-inside-avoid rounded-lg border border-slate-200 bg-white p-4">
            <span className="font-semibold text-slate-500 tabular-nums">{index + 1}.</span>
            <div className="min-w-0 flex-1 space-y-1">
              <p className="font-semibold break-words">{line.name}</p>
              {line.barcode && <ProductCode barcode={line.barcode} />}
              {line.damageImageUrl && <DamagePhoto url={line.damageImageUrl} name={line.name} />}
            </div>
            <div className="space-y-1 text-right text-xs text-slate-600 tabular-nums">
              <p className="font-semibold text-slate-800">Đã nhập {line.acceptedQty} {line.unit}</p>
              <p>Đơn giá {formatCurrency(line.unitCost)}</p>
              <p>Hỏng {line.damagedQty}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )

  return (
    <>
      <Drawer open onClose={onClose} title={row.code} description="Phiếu nhập kho" className="max-w-[640px]"
        footer={<Button variant="outline" disabled={!data || loading || !!error} leftIcon={<Printer className="size-4" />} onClick={() => window.print()}>In phiếu nhập</Button>}>
        {loading ? <p role="status">Đang tải chi tiết phiếu…</p> : error ? (
          <div role="alert">{error} <Button variant="outline" onClick={reload}>Thử lại</Button></div>
        ) : content}
      </Drawer>
      {data && !loading && !error && createPortal(
        <article className="goods-receipt-print">
          <h1 className="mb-4 text-center text-xl font-bold">Phiếu nhập kho · {data.code}</h1>
          {content}
        </article>,
        document.body,
      )}
    </>
  )
}
