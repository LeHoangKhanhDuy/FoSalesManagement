import { usePlan } from '@/hooks/usePlan'
import { useQuery } from '@/hooks/useQuery'
import { paymentService } from '@/modules/stores/services/payment.service'
import { ExternalLink, MapPinned, Send, Wallet } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card, CardHeader } from '@/components/ui/Card'
import { formatCurrency, formatNumber } from '@/lib/format'
import type { DeliveryPageState } from '@/modules/delivery/hooks/useDeliveryPage'
import { PAYMENTS } from '@/modules/delivery/types/delivery.types'

export function Directions({ origin, address }: { origin: string; address: string }) {
  const params = new URLSearchParams({ api: '1', origin, destination: address })
  return (
    <a href={'https://www.google.com/maps/dir/?' + params} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sm font-semibold text-primary-600">
      Chỉ đường <ExternalLink className="size-4" />
    </a>
  )
}
export function DeliverySummary({ page }: { page: DeliveryPageState }) {
  const plan = usePlan()
  const config = useQuery(paymentService.get, null)
  const allowed = (['cash', 'transfer'] as const).filter((item) => config.data?.paymentMethods.includes(item))
  const valid = allowed.includes(page.draft.payment)
  const { settings, route, cart, draft, patch, save, saving, manager, setTab } = page
  const setup = settings.data,
    rate = route.data?.rate ?? setup?.rate,
    map = route.data,
    t = cart.data?.totals
  const hint = !rate
    ? 'Chưa cài đặt phí giao hàng'
    : !setup?.store.address
      ? 'Cập nhật địa chỉ cửa hàng trong Cài đặt'
      : !setup?.configured
        ? 'Máy chủ chưa cấu hình khóa bản đồ Geoapify'
        : route.loading
          ? 'Đang tính quãng đường…'
          : (route.error ?? 'Nhập đầy đủ địa chỉ để xem lộ trình')
  return (
    <div className="min-w-0 space-y-4">
      <Card>
        <CardHeader
          title={
            <span className="flex items-center gap-2">
              <MapPinned className="size-5 text-primary-600" />
              Lộ trình giao hàng
            </span>
          }
          action={map && <Directions origin={map.origin} address={map.destination} />}
        />
        <div className="space-y-3 p-5 text-sm">
          {map ? (
            <>
              <img className="w-full rounded-lg" src={map.image} alt="Lộ trình xe máy từ cửa hàng đến người nhận" />
              <div className="flex items-center justify-between">
                <b className="text-lg text-primary-600">
                  {formatNumber(map.meters / 1000)} km | {map.minutes} phút
                </b>
                <a href="https://www.geoapify.com/" target="_blank" rel="noreferrer" className="text-xs text-slate-500">
                  Geoapify | © OpenStreetMap
                </a>
              </div>
              <p>
                <b className="text-primary-600">A</b> | {map.start}
              </p>
              <p>
                <b className="text-sky-600">B</b> | {map.end}
              </p>
            </>
          ) : (
            <div
              role="status"
              className="flex min-h-52 flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-slate-200 bg-slate-50 p-5 text-center text-slate-500"
            >
              <MapPinned className="size-9 text-slate-300" />
              {hint}
              {route.error && (
                <Button variant="outline" size="sm" onClick={route.reload}>
                  Thử lại
                </Button>
              )}
            </div>
          )}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-primary-50 p-3 text-primary-800">
            {rate && (
              <span>
                {formatCurrency(rate.price)}/km | Miễn phí {formatNumber(rate.freeMeters / 1000)} km đầu
              </span>
            )}
            {manager && (
              <Button variant="ghost" size="sm" onClick={() => setTab('settings')}>
                Cài đặt phí giao
              </Button>
            )}
          </div>
        </div>
      </Card>
      <Card>
        <CardHeader
          title={
            <span className="flex items-center gap-2">
              <Wallet className="size-5 text-primary-600" />
              Thanh toán
            </span>
          }
        />
        <div className="space-y-3 p-5 text-sm">
          <div className="flex gap-2">
            {allowed.map((payment) => (
              <Button variant={draft.payment === payment ? 'soft' : 'outline'} key={payment} onClick={() => patch({ payment })}>
                {PAYMENTS[payment]}
              </Button>
            ))}
          </div>
          {config.error && (
            <Button variant="outline" onClick={config.reload}>
              Tải lại phương thức thanh toán
            </Button>
          )}
          {config.data && !valid && (
            <p className="text-amber-700">{allowed.length ? 'Vui lòng chọn phương thức thanh toán.' : 'Gói chưa hỗ trợ tiền mặt hoặc chuyển khoản để giao hàng.'}</p>
          )}
          {cart.data?.stockWarnings.map((w) => (
            <p className="text-amber-700" key={w.productId}>
              {page.catalog.get(w.productId)?.name ?? 'Sản phẩm'} | Tồn kho chỉ còn {w.available}
            </p>
          ))}
          {cart.error && (
            <p className="text-rose-600">
              {cart.error}{' '}
              <Button size="sm" variant="ghost" onClick={cart.reload}>
                Thử lại
              </Button>
            </p>
          )}
          <div className="flex justify-between">
            Tiền hàng<b>{t ? formatCurrency(t.subtotal) : cart.loading ? 'Đang tính…' : '—'}</b>
          </div>
          {!!t?.discountAmount && (
            <div className="flex justify-between">
              Giảm giá<b className="text-rose-600">−{formatCurrency(t.discountAmount)}</b>
            </div>
          )}
          <div className="flex justify-between">
            Phí giao hàng<b>{map ? formatCurrency(map.fee) : '—'}</b>
          </div>
          <div className="flex items-center justify-between border-t border-slate-100 pt-3 font-bold">
            Khách cần trả<span className="text-xl text-primary-600">{t && map ? formatCurrency(t.total + map.fee) : '—'}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" disabled={saving || !valid} onClick={() => save(false)}>
              Lưu nháp
            </Button>
            <Button
              className="flex-1"
              leftIcon={<Send className="size-4" />}
              disabled={!plan.canCreate('monthlyOrderLimit') || !t || !map || !valid}
              loading={saving}
              onClick={() => save(true)}
            >
              Tạo đơn & giao tài xế
            </Button>
          </div>
        </div>
      </Card>
    </div>
  )
}
