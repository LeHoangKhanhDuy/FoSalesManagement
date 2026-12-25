import { Bike, ClipboardList, PackagePlus, Settings, Truck } from 'lucide-react'
import { RefreshButton } from '@/components/common/RefreshButton'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { cn } from '@/lib/cn'
import { useAuth } from '@/modules/auth/hooks/useAuth'
import { DeliveryForm } from '@/modules/delivery/components/DeliveryForm'
import { DeliveryOrders } from '@/modules/delivery/components/DeliveryOrders'
import { DeliverySettings } from '@/modules/delivery/components/DeliverySettings'
import { DeliverySummary } from '@/modules/delivery/components/DeliverySummary'
import { DriverTeam } from '@/modules/delivery/components/DriverTeam'
import { useDeliveryPage } from '@/modules/delivery/hooks/useDeliveryPage'

import { PrintReceipt } from '@/modules/orders/components/Receipt'

const TABS = [
  ['create', 'Tạo đơn giao', PackagePlus],
  ['orders', 'Đơn giao hàng', ClipboardList],
  ['drivers', 'Đội ngũ tài xế', Bike],
  ['settings', 'Cài đặt phí giao', Settings],
] as const
export default function DeliveryPage() {
  const { user } = useAuth()
  return user?.storeId ? (
    <Workspace key={user.storeId} manager={user.role === 'admin' || user.role === 'manager'} />
  ) : (
    <EmptyState icon={<Truck />} title="Chọn cửa hàng để giao hàng" />
  )
}
function Workspace({ manager }: { manager: boolean }) {
  const page = useDeliveryPage(manager)
  const { tab, settings, team } = page
  const error = settings.error || team.error
  return (
    <section className="space-y-4">
      <header className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight text-slate-900 uppercase">Giao hàng nội bộ</h1>
          <p className="text-sm text-slate-500">{settings.data?.store.name} | Tạo đơn, phân công tài xế và theo dõi giao hàng</p>
        </div>
        <RefreshButton onRefresh={page.reload} loading={settings.loading || team.loading || page.saving} />
      </header>
      <Card className="flex gap-5 overflow-x-auto px-5">
        {TABS.map(
          ([id, label, Icon]) =>
            (manager || id === 'create' || id === 'orders') && (
              <button
                key={id}
                disabled={page.saving}
                aria-pressed={tab === id}
                onClick={() => page.setTab(id)}
                className={cn(
                  'flex h-12 shrink-0 cursor-pointer items-center gap-2 border-b-2 px-1 text-sm font-semibold',
                  tab === id ? 'border-primary-600 text-primary-600' : 'border-transparent text-slate-500 hover:text-primary-600',
                )}
              >
                <Icon className="size-4" />
                {label}
              </button>
            ),
        )}
      </Card>
      {error ? (
        <EmptyState icon={<Truck />} title={error} action={<Button onClick={page.reload}>Thử lại</Button>} />
      ) : settings.initialLoading || team.initialLoading ? (
        <div role="status" className="h-64 animate-pulse rounded-lg bg-white" />
      ) : (
        <>
          {tab === 'create' && (
            <fieldset disabled={page.saving} className="grid min-w-0 items-start gap-4 xl:grid-cols-[1.15fr_1fr]">
              <DeliveryForm page={page} />
              <DeliverySummary page={page} />
            </fieldset>
          )}
          {tab === 'orders' && <DeliveryOrders page={page} />}
          {manager && tab === 'drivers' && <DriverTeam page={page} />}
          {manager && tab === 'settings' && <DeliverySettings key={JSON.stringify(settings.data?.rate)} page={page} />}
        </>
      )}
      <PrintReceipt data={page.printer.receipt} />
    </section>
  )
}
