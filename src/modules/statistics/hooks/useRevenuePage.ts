import { useMemo, useState } from 'react'
import { DollarSign, ReceiptText, Tag, TrendingUp } from 'lucide-react'
import { useQuery } from '@/hooks/useQuery'
import { periods, revenuePeriod, vietnamToday, type Period } from '@/modules/statistics/utils/revenue'
import { aggregate, calendarDate, dateKey, dateLabel, exportDaily, money, shiftDay } from '@/modules/statistics/utils/report'
import { statisticsService, type ReportQuery } from '@/modules/statistics/services/statistics.service'

export const ranges = { ...periods, last30: '30 ngày qua', custom: 'Tùy chọn' }
type Range = keyof typeof ranges

export function useRevenuePage() {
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
  function selectStart(date?: Date) {
    if (!date) return
    const value = dateKey(date)
    setAnchor(value)
    setEnd(value > to ? value : to)
    if (range !== 'day') setRange('custom')
    setPage(1)
  }

  function selectEnd(date?: Date) {
    if (!date) return
    setEnd(dateKey(date))
    setAnchor(from)
    setRange('custom')
    setPage(1)
  }

  return {
    toolbar: {
      range,
      period,
      anchor,
      start,
      today,
      from,
      to,
      selected,
      stores,
      store,
      channel,
      selectRange,
      selectStart,
      selectEnd,
      setAnchor,
      selectStore(value: string) {
        setStore(value)
        setPage(1)
      },
      selectChannel(value: string) {
        setChannel(value)
        setPage(1)
      },
      loading: result.loading,
      ready: Boolean(report),
      reload: result.reload,
      exportReport: () => exportDaily(daily, from, to),
    },
    label,
    result,
    report,
    metrics,
    trend,
    grain,
    setGrain,
    hours,
    daily,
    currentPage,
    setPage,
  }
}

export type RevenueToolbarState = ReturnType<typeof useRevenuePage>['toolbar']
