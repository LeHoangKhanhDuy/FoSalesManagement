import { RefreshButton } from '@/components/common/RefreshButton'
import { useState } from 'react'
import { Search, Undo2 } from 'lucide-react'
import { RetryButton } from '@/components/common/RetryButton'
import { Card } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { DatePicker } from '@/components/ui/DatePicker'
import { EmptyState } from '@/components/ui/EmptyState'
import { Pagination } from '@/components/ui/Pagination'
import { useDebounce } from '@/hooks/useDebounce'
import { useQuery } from '@/hooks/useQuery'
import { formatCurrency, formatDateTime } from '@/lib/format'
import { RestockBadge } from '@/modules/orders/components/RestockBadge'
import { ReturnDetailDrawer } from '@/modules/orders/components/ReturnDetailDrawer'
import { returnsService, type ReturnSummary } from '@/modules/orders/services/returns.service'
import { PAGE_SIZE } from '@/modules/orders/utils/orders.utils.ts'

export default function ReturnsPage() {
  const [search, setSearch] = useState('')
  const [from, setFrom] = useState<Date>()
  const [to, setTo] = useState<Date>()
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState<ReturnSummary>()
  const keyword = useDebounce(search.trim(), 250)
  const { data, loading, error, reload } = useQuery(returnsService.list, {
    page,
    pageSize: PAGE_SIZE,
    keyword: keyword || undefined,
    from: from?.toISOString(),
    to: to && new Date(to.getFullYear(), to.getMonth(), to.getDate() + 1).toISOString(),
  })
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight text-slate-900 uppercase">Quản lý trả hàng</h1>
        <p className="text-sm text-slate-500">Tra cứu và quản lý các đơn trả hàng của từng cửa hàng</p>
        </div>
        <RefreshButton onRefresh={reload} loading={loading} />
      </div>
      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center gap-2.5 p-4">
          <Input
            wrapperClassName="min-w-48 flex-1"
            placeholder="Tìm mã phiếu trả, mã hóa đơn, tên khách hàng..."
            aria-label="Tìm phiếu trả hàng"
            maxLength={100}
            leftIcon={<Search />}
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(1)
            }}
          />
          <DatePicker
            placeholder="Từ ngày"
            value={from}
            maxDate={to}
            onChange={(date) => {
              setFrom(date)
              setPage(1)
            }}
            className="h-11 min-w-32"
          />
          <DatePicker
            placeholder="Đến ngày"
            value={to}
            minDate={from}
            onChange={(date) => {
              setTo(date)
              setPage(1)
            }}
            className="h-11 min-w-32"
          />
        </div>
        {loading ? (
          <p role="status" className="p-6 text-center text-sm text-slate-500">
            Đang tải phiếu trả hàng…
          </p>
        ) : error ? (
          <div role="alert" className="flex flex-col items-center gap-3 p-6">
            <p>{error}</p>
            <RetryButton onClick={reload} />
          </div>
        ) : (
          data &&
          (data.items.length ? (
            <>
              <div className="overflow-x-auto">
                <table aria-label="Danh sách phiếu trả hàng" className="w-full min-w-[820px] text-left text-sm">
                  <thead className="bg-slate-50 text-[11px] tracking-wider text-slate-500 uppercase">
                    <tr>
                      {['STT', 'Mã phiếu trả', 'Hóa đơn gốc', 'Khách hàng', 'Ngày trả', 'SL trả', 'Trạng thái', 'Phương thức hoàn', 'Tổng giá trị hoàn'].map((label) => (
                        <th scope="col" key={label} className="px-4 py-3 whitespace-nowrap first:w-14 first:text-center last:text-right">
                          {label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.items.map((row, index) => (
                      <tr key={row.id} onClick={() => setSelected(row)} className="group cursor-pointer text-slate-600 hover:bg-slate-50/80">
                        <td className="px-4 py-3 text-center tabular-nums">{(data.page - 1) * data.pageSize + index + 1}</td>
                        <td className="px-4 py-3">
                          <button type="button" aria-haspopup="dialog" className="font-semibold text-slate-900 group-hover:text-primary-700">
                            {row.code}
                          </button>
                        </td>
                        <td className="px-4 py-3">{row.orderCode}</td>
                        <td className="px-4 py-3">{row.customer?.name ?? 'Khách lẻ'}</td>
                        <td className="px-4 py-3 whitespace-nowrap">{formatDateTime(new Date(row.createdAt))}</td>
                        <td className="px-4 py-3">{row.itemCount}</td>
                        <td className="whitespace-nowrap px-4 py-3"><RestockBadge status={row.restockStatus} /></td>
                        <td className="px-4 py-3">{row.refundMethodLabel}</td>
                        <td className="px-4 py-3 text-right font-bold text-slate-900">{formatCurrency(row.refundTotal)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Pagination page={data.page} pageSize={data.pageSize} total={data.total} onPageChange={setPage} unit="phiếu" className="border-t border-slate-100 px-4 py-3" />
            </>
          ) : (
            <EmptyState icon={<Undo2 />} title="Không tìm thấy phiếu trả hàng" className="py-14" />
          ))
        )}
      </Card>
      {selected && <ReturnDetailDrawer key={selected.id} receipt={selected} onClose={() => setSelected(undefined)} />}
    </div>
  )
}
