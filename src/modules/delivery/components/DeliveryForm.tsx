import { MapPin, Package, Truck, Trash2, UserRound } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card, CardHeader } from '@/components/ui/Card'
import { ChoiceField } from '@/components/ui/ChoiceField'
import { Field, inputClass } from '@/components/ui/FormField'
import { Input } from '@/components/ui/Input'
import { formatCurrency } from '@/lib/format'
import { DeliveryProductPicker } from '@/modules/delivery/components/DeliveryProductPicker'
import { CHANNELS } from '@/modules/delivery/types/delivery.types'
import type { DeliveryPageState } from '@/modules/delivery/hooks/useDeliveryPage'
import { QuantityStepper } from '@/modules/purchasing/components/QuantityStepper'

interface Props {
  page: DeliveryPageState
}
export function DeliveryForm({ page }: Props) {
  const { draft, patch, team, manager, setTab } = page
  const drivers = team.data?.filter((d) => d.active) ?? []
  return (
    <div className="min-w-0 space-y-4">
      <Card>
        <CardHeader
          title={
            <span className="flex items-center gap-2">
              <UserRound className="size-5 text-primary-600" />
              Thông tin người nhận
            </span>
          }
        />
        <div className="grid gap-3 p-5 sm:grid-cols-2">
          <div className="flex flex-wrap gap-2 sm:col-span-2">
            {(Object.keys(CHANNELS) as Array<keyof typeof CHANNELS>).map((channel) => (
              <Button key={channel} size="sm" variant={channel === draft.channel ? 'soft' : 'outline'} aria-pressed={channel === draft.channel} onClick={() => patch({ channel })}>
                {CHANNELS[channel]}
              </Button>
            ))}
          </div>
          <Field label="Số điện thoại" required>
            <input
              className={inputClass()}
              type="tel"
              placeholder="Nhập số điện thoại"
              maxLength={10}
              value={draft.phone}
              onChange={(e) => patch({ phone: e.target.value.replace(/\D/g, '') })}
            />
          </Field>
          <Field label="Tên người nhận" required>
            <input className={inputClass()} placeholder="Họ và tên" maxLength={100} value={draft.name} onChange={(e) => patch({ name: e.target.value })} />
          </Field>
          <Field className="sm:col-span-2" label="Địa chỉ giao hàng" required>
            <Input
              leftIcon={<MapPin />}
              placeholder="Số nhà, đường, phường xã, tỉnh thành"
              maxLength={255}
              value={draft.address}
              onChange={(e) => patch({ address: e.target.value })}
            />
          </Field>
          <Field className="sm:col-span-2" label="Ghi chú">
            <input
              className={inputClass()}
              placeholder="Hướng dẫn giao hàng, thời gian nhận…"
              maxLength={400}
              value={draft.note}
              onChange={(e) => patch({ note: e.target.value })}
            />
          </Field>
        </div>
      </Card>
      <DeliveryCart page={page} />
      <Card className="p-5">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="flex items-center gap-2 font-bold">
            <Truck className="size-5 text-primary-600" />
            Phân công giao hàng
          </h3>
          {manager && (
            <Button size="sm" variant="ghost" onClick={() => setTab('drivers')}>
              Quản lý tài xế
            </Button>
          )}
        </div>
        <ChoiceField
          key={draft.id}
          label="Tài xế"
          name="driverId"
          initial={draft.driverId ?? ''}
          disabled={!drivers.length}
          placeholder={drivers.length ? 'Chọn tài xế' : 'Chưa có tài xế hoạt động'}
          options={drivers.map((d) => ({ value: d.id, label: d.name + ' | ' + d.phone + ' | ' + d._count.deliveries + ' đơn đang xử lý' }))}
          onChange={(driverId) => patch({ driverId })}
        />
      </Card>
    </div>
  )
}
function DeliveryCart({ page }: Props) {
  const { draft, products, quantity, catalog } = page
  return (
    <Card>
      <CardHeader
        title={
          <span className="flex items-center gap-2">
            <Package className="size-5 text-primary-600" />
            Sản phẩm ({draft.items.length})
          </span>
        }
      />
      <div className="p-5">
        <DeliveryProductPicker products={products.data ?? []} loading={products.loading} selected={draft.items} onAdd={quantity} />
        {products.error && <p className="text-rose-600">{products.error}</p>}
        {!draft.items.length && <p className="pt-6 pb-2 text-center text-sm text-slate-400">Chưa có sản phẩm trong đơn</p>}
        <div className="divide-y divide-slate-100">
          {draft.items.map((i) => {
            const p = catalog.get(i.productId)
            return (
              <div key={i.productId} className="flex flex-wrap items-center gap-3 pt-3 pb-2 text-sm">
                {p?.image && <img alt="" className="size-12 rounded-lg object-contain" src={p.image} />}
                <div className="min-w-32 flex-1">
                  <b>{p?.name ?? 'Sản phẩm không còn bán'}</b>
                  {p && (
                    <p className="text-xs text-slate-500">
                      {p.barcode} | {formatCurrency(p.price)}
                    </p>
                  )}
                </div>
                <QuantityStepper name={p?.name ?? ''} packSize={1} unit={p?.unit ?? ''} value={i.quantity} onChange={(n) => quantity(i.productId, n)} />
                <b className="min-w-20 text-right">{p && formatCurrency(i.quantity * p.price)}</b>
                <Button size="icon-sm" variant="ghost" aria-label="Xóa sản phẩm" onClick={() => quantity(i.productId, -1)}>
                  <Trash2 className="size-4 text-rose-500" />
                </Button>
              </div>
            )
          })}
        </div>
      </div>
    </Card>
  )
}
