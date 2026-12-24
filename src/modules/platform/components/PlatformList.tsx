import { Ban, Building2, CalendarDays, CircleDot, Ellipsis, Eye, Pencil, Search, Store, X } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Dropdown, DropdownItem, FilterDropdown } from '@/components/ui/Dropdown'
import { Input } from '@/components/ui/Input'
import { Pagination } from '@/components/ui/Pagination'
import { displayDate } from '@/modules/platform/utils/planDates'
import { CompanyLogo } from '@/modules/platform/components/CompanyLogo'
import type { PlatformState } from '@/modules/platform/hooks/usePlatformPage'

export function PlatformList({ state }: { state: PlatformState }) {
  const { branches, companies, stores, query, filter, owner, byId, rows, status, section } = state
  const headings = branches ? ['Cửa hàng', 'Mã cửa hàng', 'Công ty', 'Địa chỉ']
    : ['Công ty', 'Cửa hàng', 'Gói dịch vụ', 'Ngày bắt đầu', 'Ngày kết thúc']
  const filters = Boolean(query || filter || owner)
  const counts = new Map<string, number>()
  for (const store of stores) counts.set(store.companyId, (counts.get(store.companyId) ?? 0) + 1)

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-center gap-2 p-4">
        <Input wrapperClassName="min-w-[240px] flex-1" leftIcon={<Search />} value={query}
          placeholder={branches ? 'Tìm tên, mã cửa hàng, công ty, địa chỉ...' : 'Tìm công ty, email, gói dịch vụ...'}
          onChange={e => state.search(e.target.value)}
          rightSlot={query && <button aria-label="Xóa tìm kiếm" onClick={() => state.search('')}><X className="size-4" /></button>} />
        {branches && <FilterDropdown icon={Building2} title="Công ty" label={byId.get(owner)?.name ?? 'Tất cả công ty'}
          value={owner} onChange={state.changeOwner} active={!!owner} optionsClassName="max-h-80 overflow-y-auto"
          options={[{ value: '', label: 'Tất cả công ty' }, ...companies.map(c => ({ value: c.id, label: c.name }))]} />}
        <FilterDropdown icon={CircleDot} title="Trạng thái" label={filter || 'Trạng thái'} active={!!filter}
          value={filter} onChange={state.changeStatus}
          options={['', 'Hoạt động', 'Tạm khóa', 'Chưa bắt đầu', 'Hết hạn', 'Đã hủy gói'].map(value => ({ value, label: value || 'Tất cả' }))} />
        {filters && <Button variant="ghost" onClick={() => state.navigate(state.section)}>Xóa lọc</Button>}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[800px] text-left text-sm">
          <thead className="bg-slate-50 text-[11px] tracking-wider text-slate-500 uppercase">
            <tr>{['STT', ...headings, 'Trạng thái', 'Thao tác'].map(h => <th key={h} className="px-4 py-3">{h}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((item, index) => {
              const label = status(item)
              return (
                <tr key={item.id} onClick={() => state.open(item)} className="cursor-pointer hover:bg-slate-50">
                  <td className="px-4 py-3 text-slate-500">{state.start + index + 1}</td>
                  <td className="px-4 py-3 font-semibold">
                    <div className="flex items-center gap-3">
                      {item.kind === 'company' && <CompanyLogo company={item} />}
                      <div>
                        <button className="text-left hover:text-primary-600 cursor-pointer">{item.name}</button>
                        {item.kind === 'company' && <p className="text-xs font-normal text-slate-500">{item.email}</p>}
                      </div>
                    </div>
                  </td>
                  {item.kind === 'branch' ? <>
                    <td className="px-4">{item.code}</td><td className="px-4">{byId.get(item.companyId)?.name}</td>
                    <td className="px-4">{item.address}</td>
                  </> : <>
                    <td className="px-4">{counts.get(item.id) ?? 0}</td><td className="px-4">{item.plan}</td>
                    <td className="px-4">{displayDate(item.startDate)}</td>
                    <td className="px-4">{displayDate(item.expires)}</td>
                  </>}
                  <td className="px-4"><Badge dot tone={label === 'Đã hủy gói' ? 'danger' : label === 'Hoạt động' ? 'success' : label === 'Hết hạn' ? 'warning' : 'neutral'}>{label}</Badge></td>
                  <td className="w-24 px-4" onClick={event => event.stopPropagation()}>
                    <Dropdown align="end" trigger={
                      <button type="button" aria-label={'Thao tác với ' + item.name}
                        className="mx-auto grid size-8 cursor-pointer place-items-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700">
                        <Ellipsis className="size-4" />
                      </button>
                    }>
                      <DropdownItem icon={Eye} label="Xem chi tiết" onClick={() => state.open(item)} />
                      <DropdownItem icon={Pencil} label="Chỉnh sửa"
                        onClick={() => state.open(item, true)} />
                      {section === 'companies' && item.kind === 'company' && <>
                        <DropdownItem icon={CalendarDays} label={item.cancelled ? 'Đăng ký lại' : 'Gia hạn gói'}
                          onClick={() => state.setAction({ kind: 'renew', company: item })} />
                        {!item.cancelled && <DropdownItem icon={Ban} label="Hủy gói" danger
                          onClick={() => state.setAction({ kind: 'cancel', company: item })} />}
                      </>}
                      {item.kind === 'company' && (
                        <DropdownItem icon={Store} label="Cửa hàng trực thuộc" onClick={() => state.navigate('stores', item.id)} />
                      )}
                    </Dropdown>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      {!rows.length && <div className="px-4 py-14 text-center text-sm text-slate-500">
        <Building2 className="mx-auto mb-3 size-9 text-slate-300" />
        {filters ? 'Không tìm thấy kết quả phù hợp.' : branches ? 'Chưa có cửa hàng.' : 'Thêm công ty đầu tiên để bắt đầu quản lý.'}
      </div>}
      {!!rows.length && <Pagination page={state.page} pageSize={state.pageSize} total={state.total}
        unit={branches ? 'cửa hàng' : 'công ty'} onPageChange={state.setPage} className="border-t border-slate-100 p-4" />}
    </Card>
  )
}
