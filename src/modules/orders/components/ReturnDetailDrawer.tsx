import { ProductCode } from '@/components/common/ProductCode'
import { ProductThumb } from '@/modules/sales/components/ProductThumb'
import { RestockBadge } from '@/modules/orders/components/RestockBadge'
import { Drawer } from '@/components/ui/Drawer'
import { FormSection } from '@/components/ui/FormField'
import { RetryButton } from '@/components/common/RetryButton'
import { useQuery } from '@/hooks/useQuery'
import { formatCurrency, formatDateTime } from '@/lib/format'
import { returnsService, type ReturnSummary } from '@/modules/orders/services/returns.service'

export function ReturnDetailDrawer({ receipt, onClose }: { receipt: ReturnSummary; onClose: () => void }) {
  const { data, error, loading, reload } = useQuery(returnsService.detail, receipt.id)
  return (
    <Drawer open onClose={onClose} title={receipt.code} description={`Phiếu trả hàng | ${formatDateTime(new Date(receipt.createdAt))}`}>
      {loading ? <p role="status">Đang tải chi tiết phiếu…</p> : error ? (
        <div role="alert" className="space-y-2"><p>{error}</p><RetryButton onClick={reload} /></div>
      ) : data && (
        <>
          <FormSection title="Thông tin phiếu">
            <dl className="grid grid-cols-2 gap-3 rounded-lg bg-slate-50 p-4 text-sm">
              {[
                ['Hóa đơn gốc', data.orderCode], ['Ngày bán', formatDateTime(new Date(data.orderCreatedAt))],
                ['Cửa hàng', data.store.name], ['Khách hàng', data.customer?.name ?? 'Khách lẻ'],
                ['Người lập', data.createdBy], ['Người duyệt', data.approvedBy],
                ['Lý do trả', data.reason], ['Ghi chú', data.note],
              ].map(([label, value]) => (
                <div key={label}><dt className="text-xs text-slate-500">{label}</dt><dd className="break-words">{value || '—'}</dd></div>
              ))}
              <div>
                <dt className="text-xs text-slate-500">Trạng thái</dt>
                <dd><RestockBadge status={data.restockStatus} /></dd>
              </div>
            </dl>
          </FormSection>
          <FormSection title={`Sản phẩm trả (${data.lines.length})`}>
            <ol className="space-y-2">
              {data.lines.map((line) => (
                <li key={line.orderLineId} className="flex items-center gap-3 rounded-lg border border-slate-200 p-3 text-sm">
                  <ProductThumb categoryId={line.categoryId ?? ''} image={line.image ?? undefined} alt={line.name} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{line.name}</p>
                    {line.barcode && <ProductCode barcode={line.barcode} />}
                  </div>
                  <div className="shrink-0 text-right"><strong>{formatCurrency(line.refundAmount)}</strong><p className="text-xs text-slate-500">{line.quantity} {line.unit} × {formatCurrency(line.price)}</p></div>
                </li>
              ))}
            </ol>
          </FormSection>
          <FormSection title="Hoàn tiền">
            <dl className="space-y-2 rounded-lg bg-slate-50 p-4 text-sm">
              {[
                ['Phương thức', data.refundMethodLabel], ['Mã tham chiếu', data.refundReference || '—'],
                ['Điểm hoàn lại', data.pointsRefunded], ['Điểm thu hồi', data.pointsRevoked],
                ['Tiền thực hoàn', formatCurrency(data.cashRefund)], ['Tổng giá trị hoàn', formatCurrency(data.refundTotal)],
              ].map(([label, value]) => <div key={label} className="flex justify-between gap-2"><dt>{label}</dt><dd className="font-semibold">{value}</dd></div>)}
            </dl>
          </FormSection>
        </>
      )}
    </Drawer>
  )
}
