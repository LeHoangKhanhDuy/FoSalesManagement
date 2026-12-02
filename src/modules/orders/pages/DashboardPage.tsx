import { Banknote, Package, ReceiptText, RefreshCw, UsersRound } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { useQuery } from '@/hooks/useQuery'
import { formatCurrency, formatNumber } from '@/lib/format'
import { ordersService } from '@/modules/orders/services/orders.service'

const metrics = [
  { label: 'Doanh thu', value: 'revenue', growth: 'revenueGrowth', icon: Banknote, tone: 'bg-primary-50 text-primary-600' },
  { label: 'Đơn hàng', value: 'orders', growth: 'ordersGrowth', icon: ReceiptText, tone: 'bg-sky-50 text-sky-600' },
  { label: 'Sản phẩm đã bán', value: 'itemsSold', growth: 'itemsSoldGrowth', icon: Package, tone: 'bg-amber-50 text-amber-600' },
  { label: 'Khách hàng', value: 'customers', growth: 'customersGrowth', icon: UsersRound, tone: 'bg-violet-50 text-violet-600' },
] as const

export default function DashboardPage() {
  const { data, error, loading, reload } = useQuery(ordersService.today, null, { errorText: 'Không tải được thống kê hôm nay' })
  return (
    <div className="space-y-4">
      <header className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight text-slate-900">Tổng quan kinh doanh</h1>
          <p className="text-sm text-slate-500">Thống kê bán hàng hôm nay</p>
        </div>
        <Button variant="outline" loading={loading} onClick={reload} leftIcon={<RefreshCw className="size-4" />}>Tải lại</Button>
      </header>
      {error && <p role="alert" className="rounded-lg bg-rose-50 p-4 text-sm text-rose-700">{error}</p>}
      {(data || loading) && <div aria-busy={loading} className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map(({ label, value, growth, icon: Icon, tone }) => (
          <Card key={value} className="flex items-center gap-3 p-4">
            <span className={`grid size-12 shrink-0 place-items-center rounded-lg ${tone}`}><Icon className="size-5" /></span>
            <div>
              <p className="text-xs font-medium text-slate-500">{label}</p>
              <p className="text-xl font-bold text-slate-900">{data ? (value === 'revenue' ? formatCurrency(data[value]) : formatNumber(data[value])) : '…'}</p>
              {data && <p className="text-xs text-slate-500">{data[growth] > 0 ? '+' : ''}{formatNumber(data[growth])}% so với cùng giờ hôm qua</p>}
            </div>
          </Card>
        ))}
      </div>}
    </div>
  )
}
