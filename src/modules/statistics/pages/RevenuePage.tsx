import { useMemo, useState, type ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { CalendarDays, DollarSign, Download, FileText, ReceiptText, RefreshCw, Store, Tag, TrendingUp } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { FilterDropdown } from '@/components/ui/Dropdown'
import { DatePicker } from '@/components/ui/DatePicker'
import { Pagination } from '@/components/ui/Pagination'
import { RetryButton } from '@/components/common/RetryButton'
import { useQuery } from '@/hooks/useQuery'
import { REVENUE_ROLES } from '@/config/navigation'
import { useAuth } from '@/modules/auth/hooks/useAuth'
import { ProductThumb } from '@/modules/sales/components/ProductThumb'
import { PATHS } from '@/routes/paths'
import { periods, quarters, revenuePeriod, vietnamToday, type Period } from '@/modules/statistics/utils/revenue'
import { aggregate, calendarDate, channels, dateKey, dateLabel, exportDaily, money, shiftDay } from '@/modules/statistics/utils/report'
import { RevenueChart } from '@/modules/statistics/components/RevenueChart'
import { statisticsService, type ReportQuery } from '@/modules/statistics/services/statistics.service'

const ranges = { ...periods, last30: '30 ngày qua', custom: 'Tùy chọn' }
type Range = keyof typeof ranges
const palette = ['#22c55e', '#7dd3fc', '#facc15', '#a78bfa']
const options = (entries: Record<string, string>) => Object.entries(entries).map(([value, label]) => ({ value, label }))
const empty = <p className="grid min-h-28 place-items-center text-sm text-slate-400">Chưa có giao dịch trong kỳ</p>

function Panel({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <Card className="min-w-0 p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-[15px] font-bold text-slate-900">{title}</h2>
        {action}
      </div>
      {children}
    </Card>
  )
}

function RevenueDashboard({ admin }: { admin: boolean }) {
  const [range, setRange] = useState<Range>('day')
  const [anchor, setAnchor] = useState(vietnamToday)
  const [end, setEnd] = useState(anchor)
  const [store, setStore] = useState('')
  const [channel, setChannel] = useState('')
  const period: Period = range === 'custom' || range === 'last30' ? 'day' : range
  const selected = revenuePeriod(period, anchor)
  const from = range === 'last30' ? shiftDay(anchor, -29) : selected.date
  const start = calendarDate(from)
  const finish = new Date(start)
  if (period !== 'day') {
    finish.setMonth(start.getMonth() + { month: 1, quarter: 3, year: 12 }[period], 0)
  }
  const to = range === 'custom' ? end : range === 'last30' ? anchor : dateKey(finish)
  const query: ReportQuery = { period, date: from, endDate: to, storeId: store || undefined, channel: channel || undefined }
  const key = JSON.stringify(query)
  const result = useQuery(async (params: ReportQuery) => ({ key: JSON.stringify(params), report: await statisticsService.report(params) }), query)
  const report = result.data?.key === key ? result.data.report : undefined
  const stores = result.data?.report.stores ?? []
  const daily = useMemo(() => aggregate(report?.buckets ?? [], (r) => r.day).reverse(), [report])
  const [grain, setGrain] = useState('day')
  const [page, setPage] = useState(1)
  const currentPage = Math.min(page, Math.max(1, Math.ceil(daily.length / 5)))
  const buckets = report?.buckets ?? []
  const totals = aggregate(buckets, () => 'total')[0]
  const revenue = totals?.revenue ?? 0
  const orders = totals?.orders ?? 0
  const profit = totals?.profit ?? 0
  const mix = aggregate(buckets, (r) => r.channel).sort((a, b) => b.revenue - a.revenue)
  let stop = 0
  const gradient = mix
    .map((r, i) => {
      const begin = stop
      stop += revenue ? (100 * r.revenue) / revenue : 0
      return palette[i % palette.length] + ' ' + begin + '% ' + stop + '%'
    })
    .join(',')
  const trend = aggregate(buckets, (r) => {
    if (grain === 'month') return r.day.slice(0, 7)
    if (grain === 'week') return shiftDay(r.day, -((calendarDate(r.day).getDay() + 6) % 7))
    return r.day
  }).map((r) => ({ ...r, label: grain === 'month' ? r.label.split('-').reverse().join('/') : dateLabel(r.label).slice(0, 5) }))
  const hours = aggregate(buckets, (r) => String(r.hour).padStart(2, '0') + 'h')
  const label = range === 'custom' || range === 'last30' ? dateLabel(from) + ' – ' + dateLabel(to) : selected.label
  const change = (value: number, previous: number) => {
    if (!previous) return 'Chưa có cơ sở so sánh kỳ trước'
    const percent = (value / previous - 1) * 100
    return (percent > 0 ? '+' : '') + percent.toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + '% so với kỳ trước'
  }
  const average = orders ? revenue / orders : 0
  const prior = report?.previous
  const metrics = [
    { name: 'Tổng doanh thu', value: money(revenue), hint: prior ? change(revenue, prior.revenue) : label, icon: DollarSign, tone: 'bg-primary-50 text-primary-600' },
    {
      name: 'Đơn hàng thành công',
      value: orders.toLocaleString('vi-VN'),
      hint:
        'Trung bình ' + (orders / (1 + Math.round((calendarDate(to).getTime() - start.getTime()) / 86400000))).toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + ' đơn/ngày',
      icon: ReceiptText,
      tone: 'bg-sky-50 text-sky-600',
    },
    {
      name: 'Giá trị đơn trung bình',
      value: money(average),
      hint: prior ? change(average, prior.orders ? prior.revenue / prior.orders : 0) : 'Trên mỗi đơn thành công',
      icon: Tag,
      tone: 'bg-amber-50 text-amber-600',
    },
    {
      name: 'Lợi nhuận gộp',
      value: money(profit),
      hint: revenue ? 'Biên lợi nhuận ' + ((profit / revenue) * 100).toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + '%' : 'Theo giá vốn khi bán',
      icon: TrendingUp,
      tone: 'bg-rose-50 text-rose-600',
    },
  ]
  function selectRange(next: string) {
    setRange(next as Range)
    if (next === 'last30') setAnchor(vietnamToday())
    if (next === 'custom') {
      setAnchor(from)
      setEnd(to)
    }
    setPage(1)
  }
  const today = calendarDate(vietnamToday())
  return (
    <div className="revenue-report flex flex-col gap-3">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight text-slate-900">Thống kê doanh thu</h1>
          <p className="text-sm text-slate-500">Theo dõi doanh thu, lợi nhuận và hiệu quả bán hàng theo thời gian</p>
          <p className="hidden print:block">
            {label} · {stores.find((s) => s.id === store)?.name ?? (admin ? 'Toàn hệ thống' : stores[0]?.name)} · {channels[channel] ?? 'Tất cả kênh bán'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2 print:hidden">
          <Button variant="outline" loading={result.loading} onClick={result.reload} leftIcon={<RefreshCw className="size-4" />}>
            Tải lại
          </Button>
          <Button variant="outline" disabled={!report} onClick={() => exportDaily(daily, from, to)} leftIcon={<Download className="size-4" />}>
            Xuất Excel
          </Button>
          <Button disabled={!report} onClick={() => window.print()} leftIcon={<FileText className="size-4" />}>
            Tạo báo cáo
          </Button>
        </div>
      </header>
      <div className="flex flex-wrap items-center gap-2 print:hidden">
        <FilterDropdown icon={CalendarDays} title="Kỳ thống kê" label={ranges[range]} value={range} options={options(ranges)} onChange={selectRange} />
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
          <span>Từ</span>
          <DatePicker
            value={start}
            today={today}
            clearable={false}
            onChange={(d) => {
              if (d) {
                const v = dateKey(d)
                setAnchor(v)
                setEnd(v > to ? v : to)
                if (range !== 'day') setRange('custom')
                setPage(1)
              }
            }}
          />
          <span>Đến</span>
          <DatePicker
            value={calendarDate(to)}
            today={today}
            minDate={start}
            clearable={false}
            onChange={(d) => {
              if (d) {
                setEnd(dateKey(d))
                setAnchor(from)
                setRange('custom')
                setPage(1)
              }
            }}
          />
        </div>
        {period === 'quarter' && (
          <FilterDropdown
            icon={CalendarDays}
            title="Chọn quý"
            label={selected.label}
            value={from.slice(5, 7)}
            options={quarters.map((q, i) => ({ value: String(3 * i + 1).padStart(2, '0'), label: 'Quý ' + q }))}
            onChange={(m) => setAnchor(anchor.slice(0, 4) + '-' + m + '-01')}
          />
        )}
        {period === 'month' && (
          <FilterDropdown
            icon={CalendarDays}
            title="Chọn tháng"
            label={selected.label}
            value={from.slice(5, 7)}
            menuClassName="max-h-64 overflow-y-auto"
            options={Array.from({ length: 12 }, (_, i) => ({ value: String(i + 1).padStart(2, '0'), label: 'Tháng ' + (i + 1) }))}
            onChange={(m) => setAnchor(anchor.slice(0, 4) + '-' + m + '-01')}
          />
        )}
        {period !== 'day' && (
          <FilterDropdown
            icon={CalendarDays}
            title="Chọn năm"
            label={anchor.slice(0, 4)}
            value={anchor.slice(0, 4)}
            menuClassName="max-h-64 overflow-y-auto"
            options={Array.from({ length: today.getFullYear() + 51 - 1900 }, (_, i) => String(today.getFullYear() + 50 - i)).map((y) => ({ value: y, label: y }))}
            onChange={(y) => setAnchor(y + '-' + anchor.slice(5, 7) + '-01')}
          />
        )}
        {admin ? (
          <FilterDropdown
            icon={Store}
            title="Chi nhánh"
            label={'Chi nhánh: ' + (stores.find((s) => s.id === store)?.name ?? 'Tất cả')}
            value={store}
            menuClassName="max-h-64 overflow-y-auto"
            options={[{ value: '', label: 'Tất cả' }, ...stores.map((s) => ({ value: s.id, label: s.name }))]}
            onChange={(v) => {
              setStore(v)
              setPage(1)
            }}
          />
        ) : (
          <span className="inline-flex h-11 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-sm">
            <Store className="size-4" />
            {stores[0]?.name ?? 'Cửa hàng của bạn'}
          </span>
        )}
        <FilterDropdown
          icon={Tag}
          title="Kênh bán"
          label={'Kênh bán: ' + (channels[channel] ?? 'Tất cả')}
          value={channel}
          options={options({ '': 'Tất cả', ...channels })}
          onChange={(v) => {
            setChannel(v)
            setPage(1)
          }}
        />
      </div>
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
            <Panel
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
            </Panel>
            <Panel title="Cơ cấu doanh thu">
              {revenue > 0 ? (
                <div className="flex flex-wrap items-center justify-around gap-4 py-2">
                  <div className="grid size-36 shrink-0 place-items-center rounded-full" style={{ background: 'conic-gradient(' + gradient + ')' }}>
                    <div className="grid size-24 place-content-center rounded-full bg-white text-center">
                      <strong className="text-sm">{money(revenue)}</strong>
                      <span className="text-[11px] text-slate-500">Tổng doanh thu</span>
                    </div>
                  </div>
                  <ul className="min-w-32 flex-1 divide-y divide-slate-100">
                    {mix.map((r, i) => (
                      <li key={r.label} className="flex items-start gap-2 py-2 text-xs">
                        <i className="mt-1 size-2.5 rounded-full" style={{ background: palette[i % palette.length] }} />
                        <div className="flex-1">
                          {channels[r.label] ?? r.label}
                          <p className="text-slate-500">{money(r.revenue)}</p>
                        </div>
                        <strong>{Math.round((r.revenue / revenue) * 100)}%</strong>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                empty
              )}
            </Panel>
          </div>
          <div className="grid gap-3 lg:grid-cols-2">
            <Panel title="Top sản phẩm mang lại doanh thu">
              {report.products.length ? (
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 text-left text-xs text-slate-500">
                    <tr>
                      <th>#</th>
                      <th>Sản phẩm</th>
                      <th className="text-right">Doanh thu</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.products.map((p, i) => (
                      <tr key={p.id} className="border-b border-slate-100">
                        <td>{i + 1}</td>
                        <td className="flex items-center gap-2 py-1">
                          <ProductThumb categoryId="" size="sm" image={p.image ?? undefined} alt={p.name} className="size-8" />
                          <div>
                            {p.name}
                            <p className="text-xs text-slate-400">{p.barcode}</p>
                          </div>
                        </td>
                        <td className="text-right font-semibold">{money(p.revenue)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                empty
              )}
            </Panel>
            <Panel title="Khung giờ bán tốt">
              <RevenueChart points={hours} bars />
            </Panel>
          </div>
          <Panel title="Chi tiết doanh thu theo ngày">
            {daily.length ? (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full whitespace-nowrap text-right text-sm">
                    <thead className="bg-slate-50 text-xs text-slate-500">
                      <tr>
                        {['Ngày', 'Đơn hàng', 'Doanh thu', 'Giảm giá khi bán', 'Lợi nhuận gộp'].map((s, i) => (
                          <th key={s} className={'px-3 py-2 ' + (!i ? 'text-left' : '')}>
                            {s}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {daily.map((r, i) => (
                        <tr key={r.label} className={'border-b border-slate-100 ' + (Math.floor(i / 5) !== currentPage - 1 ? 'hidden print:table-row' : '')}>
                          <td className="px-3 py-2 text-left">{dateLabel(r.label)}</td>
                          {[r.orders.toLocaleString('vi-VN'), money(r.revenue), money(r.discount), money(r.profit)].map((v, j) => (
                            <td key={j} className="px-3">
                              {v}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <Pagination page={currentPage} total={daily.length} pageSize={5} onPageChange={setPage} unit="ngày" className="pt-3 print:hidden" />
              </>
            ) : (
              empty
            )}
          </Panel>
        </>
      )}
    </div>
  )
}

export default function RevenuePage() {
  const { user } = useAuth()
  return user && REVENUE_ROLES.includes(user.role) ? <RevenueDashboard admin={user.role === 'admin'} /> : <Navigate to={PATHS.pos} replace />
}
