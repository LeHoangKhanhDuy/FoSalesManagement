import { CircleDot, Ellipsis, Pencil, Search } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Card } from '@/components/ui/Card'
import { Dropdown, DropdownItem, FilterDropdown } from '@/components/ui/Dropdown'
import { Input } from '@/components/ui/Input'
import { Pagination } from '@/components/ui/Pagination'
import { displayDate, planStatus } from '@/modules/platform/utils/planDates'
import { formatCurrency } from '@/lib/format'
import type { PlatformState } from '@/modules/platform/hooks/usePlatformPage'

export function PlanList({ state }: { state: PlatformState }) {
  const { planRows, plans, pageSize, filter, changeStatus, query, search, setAction } = state
  const statuses = ['', 'Đang cung cấp', 'Chưa bắt đầu', 'Đã kết thúc', 'Ngừng cung cấp', 'Chưa cấu hình']
  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap gap-2 p-4">
        <Input wrapperClassName="min-w-[240px] flex-1" leftIcon={<Search />} value={query}
          placeholder="Tìm tên gói dịch vụ..." onChange={e => search(e.target.value)} />
        <FilterDropdown icon={CircleDot} title="Trạng thái" value={filter} label={filter || 'Trạng thái'}
          active={!!filter} onChange={changeStatus} options={statuses.map(value => ({
            value, label: value || 'Tất cả', count: plans.filter(p => !value || planStatus(p, state.today) === value).length,
          }))} />
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[780px] text-left text-sm">
          <thead className="bg-slate-50 text-[11px] tracking-wider text-slate-500 uppercase">
            <tr>{['STT', 'Tên gói', 'Giá gói', 'Ngày bắt đầu', 'Ngày kết thúc', 'Công ty chưa hủy', 'Trạng thái', 'Thao tác'].map(h =>
              <th className="px-4 py-3" key={h}>{h}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {planRows.map((plan, index) => (
              <tr key={plan.id} className="hover:bg-slate-50">
                <td className="px-4 py-3">{state.start + index + 1}</td>
                <td className="px-4 font-semibold">{plan.name}</td>
                <td className="px-4">{plan.price === null ? 'Chưa cấu hình' : formatCurrency(plan.price)}</td>
                <td className="px-4">{displayDate(plan.startDate)}</td>
                <td className="px-4">{displayDate(plan.endDate)}</td>
                <td className="px-4">{plan._count.companies}</td>
                <td className="px-4"><Badge dot tone={planStatus(plan, state.today) === 'Đang cung cấp' ? 'success' : 'neutral'}>
                  {planStatus(plan, state.today)}
                </Badge></td>
                <td className="w-24 px-4">
                  <Dropdown trigger={<button aria-label={'Thao tác với ' + plan.name}
                    className="mx-auto grid size-8 cursor-pointer place-items-center rounded-lg text-slate-400 hover:bg-slate-100">
                    <Ellipsis className="size-4" /></button>}>
                    <DropdownItem icon={Pencil} label="Chỉnh sửa" onClick={() => setAction({ kind: 'configure', plan })} />
                  </Dropdown>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!planRows.length ? <p className="py-14 text-center text-slate-500">{plans.length ? 'Không tìm thấy gói phù hợp.' : 'Chưa có gói dịch vụ.'}</p>
        : <Pagination page={state.page} pageSize={pageSize} total={state.total} onPageChange={state.setPage} unit="gói" className="p-4" />}
    </Card>
  )
}
