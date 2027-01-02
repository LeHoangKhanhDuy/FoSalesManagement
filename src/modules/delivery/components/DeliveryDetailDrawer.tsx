import { Printer } from 'lucide-react'
import { RetryButton } from '@/components/common/RetryButton'
import { Avatar } from '@/components/ui/Avatar'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Drawer } from '@/components/ui/Drawer'
import { Modal } from '@/components/ui/Modal'
import { useLastValue } from '@/hooks/useLastValue'
import { useQuery } from '@/hooks/useQuery'
import { formatCurrency, formatDateTime, formatNumber } from '@/lib/format'
import { Directions } from '@/modules/delivery/components/DeliverySummary'
import type { DeliveryPageState } from '@/modules/delivery/hooks/useDeliveryPage'
import { CHANNELS, PAYMENTS, STATUS } from '@/modules/delivery/types/delivery.types'
import { OrderDetails, Section } from '@/modules/orders/components/OrderDetails'
import { ordersService } from '@/modules/orders/services/orders.service'
import { ProductThumb } from '@/modules/sales/components/ProductThumb'

const ACTIONS = { delivering: 'Bắt đầu giao', completed: 'Hoàn tất giao hàng', cancelled: 'Hủy đơn' }

interface Props {
  page: DeliveryPageState
}

function InvoiceDetails({ id }: { id: string }) {
  const { data, loading, error, reload } = useQuery(ordersService.get, id)
  if (error)
    return (
      <div className="mt-6 flex items-center justify-between rounded-lg bg-rose-50 p-3 text-sm text-rose-600">
        {error}
        <RetryButton onClick={reload} />
      </div>
    )
  if (!data) return <div role="status" className="mt-6 h-36 animate-pulse rounded-lg bg-slate-100" />
  return <OrderDetails view={data} order={data} loading={loading} onRetry={reload} />
}

export function DeliveryDetailDrawer({ page }: Props) {
  const { selected, select, setAction, action, saving, transition, resume, printer } = page
  const row = useLastValue(selected)
  if (!row) return null
  const { payload, order, orderId, driver, status } = row
  const canCancel = status === 'assigned' || status === 'delivering' || status === 'draft'
  return (
    <>
      <Drawer
        open={!!selected}
        onClose={() => !action && select(null)}
        title={order?.code ?? 'Đơn giao hàng'}
        description={formatDateTime(new Date(row.createdAt)) + ' | ' + CHANNELS[payload.channel]}
        headerExtra={
          <Badge dot className="mt-1 whitespace-nowrap" tone={STATUS[status].tone}>
            {STATUS[status].label}
          </Badge>
        }
        footer={
          <div className="flex w-full min-w-0 items-center gap-2 overflow-x-auto p-1 [&>button]:px-3">
            {orderId && (
              <Button
                className="mr-auto"
                variant="outline"
                leftIcon={<Printer className="size-4" />}
                loading={printer.printingId === orderId}
                disabled={!!printer.printingId}
                onClick={() => printer.print(orderId)}
              >
                In hóa đơn
              </Button>
            )}
            {canCancel && (
              <Button variant="danger" onClick={() => setAction('cancelled')}>
                Hủy đơn
              </Button>
            )}
            {status === 'draft' && (
              <Button className="ml-auto" onClick={() => resume(row)}>
                Tiếp tục
              </Button>
            )}
            {status === 'assigned' && <Button onClick={() => setAction('delivering')}>Bắt đầu giao</Button>}
            {status === 'delivering' && <Button onClick={() => setAction('completed')}>{payload.payment === 'cash' ? 'Đã giao và thu tiền' : 'Hoàn tất giao hàng'}</Button>}
          </div>
        }
      >
        <Section title="Người nhận">
          <div className="space-y-3 rounded-lg border border-slate-100 p-3 text-sm">
            <div className="flex items-center gap-3">
              <Avatar name={payload.name || 'Khách lẻ'} />
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-slate-900">{payload.name || 'Chưa có tên'}</p>
                <p className="text-xs text-slate-500">{payload.phone || 'Chưa có số điện thoại'}</p>
              </div>
              {payload.address && <Directions origin={page.settings.data?.store.address ?? ''} address={payload.address} />}
            </div>
            {payload.address && <p className="border-t border-slate-100 pt-2 text-slate-600">{payload.address}</p>}
          </div>
        </Section>
        <Section title="Thông tin giao hàng">
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2.5 rounded-lg bg-slate-50 p-4 text-sm text-slate-500 [&>dd]:text-right [&>dd]:font-medium [&>dd]:text-slate-800">
            <dt>Tài xế</dt>
            <dd>{driver?.name ?? 'Chưa phân công'}</dd>
            {driver && (
              <>
                <dt>Số điện thoại</dt>
                <dd>{driver.phone}</dd>
                <dt>Biển số xe</dt>
                <dd>{driver.plate || '—'}</dd>
              </>
            )}
            {row.meters !== null && (
              <>
                <dt>Quãng đường</dt>
                <dd>{formatNumber(row.meters / 1000)} km</dd>
              </>
            )}
            <dt>Hình thức thu tiền</dt>
            <dd>{PAYMENTS[payload.payment]}</dd>
          </dl>
        </Section>
        {orderId ? (
          <InvoiceDetails key={orderId} id={orderId} />
        ) : (
          <>
            <Section title={'Sản phẩm (' + payload.items.length + ')'}>
              <ul className="scrollbar-none max-h-[380px] divide-y divide-slate-100 overflow-y-auto rounded-lg border border-slate-100">
                {payload.items.map((i) => {
                  const p = page.catalog.get(i.productId)
                  return (
                    <li key={i.productId} className="flex items-center gap-3 p-3 text-sm">
                      <ProductThumb categoryId={p?.categoryId ?? ''} image={p?.image} alt={p?.name ?? ''} size="sm" />
                      <span className="min-w-0 flex-1 truncate font-semibold">{p?.name ?? 'Sản phẩm không còn bán'}</span>
                      <b>
                        {i.quantity} {p?.unit}
                      </b>
                    </li>
                  )
                })}
                {!payload.items.length && <li className="p-3 text-sm text-slate-500">Chưa có sản phẩm</li>}
              </ul>
            </Section>
            {payload.note && (
              <Section title="Ghi chú">
                <p className="rounded-lg border border-slate-100 p-3 text-sm text-slate-600">{payload.note}</p>
              </Section>
            )}
          </>
        )}
      </Drawer>
      {action && (
        <Modal
          open
          title={ACTIONS[action]}
          onClose={() => !saving && setAction(null)}
          footer={
            <div className="flex justify-end gap-2">
              <Button variant="outline" disabled={saving} onClick={() => setAction(null)}>
                Quay lại
              </Button>
              <Button loading={saving} onClick={transition}>
                Xác nhận
              </Button>
            </div>
          }
        >
          {action === 'completed'
            ? payload.payment === 'cash'
              ? 'Xác nhận đã nhận đủ ' + formatCurrency(order?.total ?? 0) + ' từ khách hàng?'
              : 'Xác nhận đã giao hàng? Đơn chỉ hoàn tất sau khi SePay báo nhận đủ tiền.'
            : action === 'cancelled'
              ? order
                ? 'Xác nhận hàng đã về cửa hàng để hủy đơn và hoàn kho?'
                : 'Hủy bản nháp này?'
              : 'Tài xế đã nhận hàng và bắt đầu giao?'}
        </Modal>
      )}
    </>
  )
}
