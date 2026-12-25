import { Ban, CircleAlert, CircleCheck, Undo2, UserRound } from 'lucide-react'
import { authStore } from '@/modules/auth/utils/auth.utils'
import { Avatar } from '@/components/ui/Avatar'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Drawer } from '@/components/ui/Drawer'
import { useLastValue } from '@/hooks/useLastValue'
import { formatCurrency, formatDateTime, formatNumber } from '@/lib/format'
import { OrderDetails, Section } from '@/modules/orders/components/OrderDetails'
import type { OrderAction, OrderDetail, OrderPayment, OrderSummary } from '@/modules/orders/types/orders.types'
import { availableActions, ORDER_STATUS } from '@/modules/orders/utils/orders.utils'
import { TIER_LABEL } from '@/modules/sales/utils/constants'

interface OrderDetailDrawerProps {
  summary: OrderSummary | null
  order: OrderDetail | null
  loading: boolean
  error?: string
  printing: boolean
  onReturnItems: (order: OrderDetail) => void
  onRetry: () => void
  onClose: () => void
  onAction: (order: OrderSummary, action: OrderAction, payments?: OrderPayment[]) => void
  onPrint: (order: OrderSummary) => void
}

const ACTION_BUTTONS: Record<OrderAction, { label: string; icon: typeof Ban; variant?: 'danger' }> = {
  cancel: { label: 'Hủy đơn', icon: Ban, variant: 'danger' },
  refund: { label: 'Hoàn tiền', icon: Undo2, variant: 'danger' },
  confirm: { label: 'Đã nhận tiền', icon: CircleCheck },
}

export function OrderDetailDrawer({ summary: openSummary, order: openOrder, loading, error, printing, onRetry, onClose, onAction, onPrint, onReturnItems }: OrderDetailDrawerProps) {
  const summary = useLastValue(openSummary)
  const lastOrder = useLastValue(openOrder)
  if (!summary) return null
  const order = lastOrder?.id === summary.id ? lastOrder : null
  const view: OrderSummary = order ?? summary
  const status = ORDER_STATUS[view.status]
  const inactive = view.status === 'cancelled' || view.status === 'refunded'
  const role = authStore.get()?.user.role
  const canReturnItems = availableActions(view).includes('refund')
  return (
    <Drawer
      open={!!openSummary}
      onClose={onClose}
      title={view.code}
      description={`${formatDateTime(new Date(view.createdAt))} | ${view.channel === 'pos' ? 'Tại quầy' : view.channel === 'delivery' ? 'Giao hàng nội bộ' : 'Online'}`}
      headerExtra={
        <Badge tone={status.tone} dot className="mt-1 whitespace-nowrap">
          {status.label}
        </Badge>
      }
      footer={
        <div className="flex w-full min-w-0 items-center gap-2 overflow-x-auto py-1 px-1 [&>button]:px-3">
          <Button className="mr-auto" variant="outline" loading={printing} onClick={() => onPrint(view)}>
            In hóa đơn
          </Button>
          {order && canReturnItems && order.lines.some((line) => !line.isGift && line.quantity > line.returnedQty) && (
            <Button variant="outline" onClick={() => onReturnItems(order)}>Trả theo sản phẩm</Button>
          )}
          {availableActions(view).map((a) => {
            if (a === 'refund' && role === 'cashier') return null
            const { label, variant } = ACTION_BUTTONS[a]
            return (
              <Button key={a} variant={variant} onClick={() => onAction(view, a, order?.payments)}>
                {label}
              </Button>
            )
          })}
        </div>
      }
    >
      {inactive && view.reason && (
        <div className="mb-6 flex gap-2.5 rounded-lg bg-rose-50 p-3.5 text-sm text-rose-700">
          <CircleAlert className="mt-0.5 size-4 shrink-0" />
          <p>
            <span className="font-semibold">{view.status === 'cancelled' ? 'Lý do hủy: ' : 'Lý do hoàn tiền: '}</span>
            {view.reason}
          </p>
        </div>
      )}
      {view.status === 'pending' && (
        <div className="mb-6 flex gap-2.5 rounded-lg bg-amber-50 p-3.5 text-sm text-amber-700">
          <CircleAlert className="mt-0.5 size-4 shrink-0" />
          <p>
            {view.channel === 'delivery' ? 'Xác nhận thu tiền tại Giao hàng nội bộ.' : `Còn ${formatCurrency(view.pendingAmount)} chờ khách chuyển khoản. Kiểm tra tài khoản rồi bấm “Đã nhận tiền”.`}
          </p>
        </div>
      )}

      <Section title="Khách hàng">
        {view.customer ? (
          <div className="flex items-center gap-3 rounded-lg border border-slate-100 p-3">
            <Avatar name={view.customer.name} />
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-slate-900">{view.customer.name}</p>
              <p className="text-xs text-slate-500">
                {view.customer.phone} | {formatNumber(view.customer.points)} điểm
              </p>
            </div>
            <Badge tone={TIER_LABEL[view.customer.tier].tone}>{TIER_LABEL[view.customer.tier].label}</Badge>
          </div>
        ) : (
          <div className="flex items-center gap-3 rounded-lg border border-dashed border-slate-200 p-3 text-sm text-slate-500">
            <span className="grid size-9 place-items-center rounded-full bg-slate-100">
              <UserRound className="size-4" />
            </span>
            Khách lẻ — không lưu thông tin
          </div>
        )}
      </Section>

      <OrderDetails view={view} order={order} loading={loading} error={error} onRetry={onRetry} />
    </Drawer>
  )
}
