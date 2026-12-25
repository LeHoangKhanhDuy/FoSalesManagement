import { Navigate } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { RetryButton } from '@/components/common/RetryButton'
import { REVENUE_ROLES } from '@/config/navigation'
import { useAuth } from '@/modules/auth/hooks/useAuth'
import { RevenueChart } from '@/modules/statistics/components/RevenueChart'
import { RevenueDetails } from '@/modules/statistics/components/RevenueDetails'
import { RevenuePanel } from '@/modules/statistics/components/RevenuePanel'
import { RevenuePaymentMix } from '@/modules/statistics/components/RevenuePaymentMix'
import { RevenueToolbar } from '@/modules/statistics/components/RevenueToolbar'
import { useRevenuePage } from '@/modules/statistics/hooks/useRevenuePage'
import { channels } from '@/modules/statistics/utils/report'
import { PATHS } from '@/routes/paths'

function RevenueDashboard({ admin }: { admin: boolean }) {
  const { toolbar, label, result, report, metrics, trend, grain, setGrain, hours, daily, currentPage, setPage } = useRevenuePage()
  const { store, stores, channel } = toolbar
  return (
    <div className="revenue-report flex flex-col gap-3 print:box-decoration-clone print:p-[10mm]">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight text-slate-900">Thống kê doanh thu</h1>
          <p className="text-sm text-slate-500">Theo dõi doanh thu, lợi nhuận và hiệu quả bán hàng theo thời gian</p>
          <p className="hidden print:block">
            {label} | {stores.find((s) => s.id === store)?.name ?? (admin ? 'Toàn hệ thống' : stores[0]?.name)} | {channels[channel] ?? 'Tất cả kênh bán'}
          </p>
        </div>
      </header>
      <RevenueToolbar admin={admin} filters={toolbar} />
      {result.error && (
        <Card className="flex items-center justify-between p-4 text-sm text-rose-600">
          <span role="alert">{result.error}</span>
          <RetryButton onClick={result.reload} />
        </Card>
      )}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-busy={result.loading}>
        {metrics.map(({ name, value, hint, icon: Icon, tone }) => (
          <Card key={name} className="flex items-center gap-3 p-4">
            <span className={'grid size-12 shrink-0 place-items-center rounded-lg ' + tone}>
              <Icon className="size-5" />
            </span>
            <div>
              <p className="text-xs font-medium text-slate-600">{name}</p>
              <p className="text-xl font-bold tracking-tight">{report ? value : '—'}</p>
              <p className="text-xs text-slate-500">{hint}</p>
            </div>
          </Card>
        ))}
      </div>
      {!report ? (
        result.loading && (
          <Card className="p-8 text-center text-sm text-slate-500" role="status">
            Đang tải báo cáo…
          </Card>
        )
      ) : (
        <>
          <div className="grid gap-3 xl:grid-cols-[1.75fr_1fr]">
            <RevenuePanel
              title="Doanh thu theo thời gian"
              action={
                <div className="flex gap-1 print:hidden">
                  {Object.entries({ day: 'Ngày', week: 'Tuần', month: 'Tháng' }).map(([k, v]) => (
                    <Button key={k} size="sm" aria-pressed={grain === k} variant={grain === k ? 'primary' : 'ghost'} onClick={() => setGrain(k)}>
                      {v}
                    </Button>
                  ))}
                </div>
              }
            >
              <RevenueChart points={trend} />
            </RevenuePanel>
            <RevenuePaymentMix rows={report.paymentMethods} />
          </div>
          <RevenueDetails products={report.products} daily={daily} hours={hours} currentPage={currentPage} setPage={setPage} />
        </>
      )}
    </div>
  )
}

export default function RevenuePage() {
  const { user } = useAuth()
  return user && REVENUE_ROLES.includes(user.role) ? <RevenueDashboard admin={user.role === 'admin'} /> : <Navigate to={PATHS.pos} replace />
}
