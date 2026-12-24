import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { useQuery } from '@/hooks/useQuery'
import { shifts } from '../services/shifts.service'
import { ListFilter, Users } from 'lucide-react'
import { DatePicker } from '@/components/ui/DatePicker'
import { FilterDropdown } from '@/components/ui/Dropdown'
import { calendarDate, dateKey } from '@/modules/statistics/utils/report'
import { code, time, status, panel } from './shiftPresentation'

const statuses = [
  { value: '', label: 'Tất cả trạng thái' },
  { value: 'open', label: 'Đang mở' },
  { value: 'pending', label: 'Chờ duyệt' },
  { value: 'closed', label: 'Đã đóng' },
]

export function ShiftHistory() {
  const [filter, setFilter] = useState({ date: '', cashierId: '', status: '' })
  const [pages, setPages] = useState<string[]>([])
  const params = new URLSearchParams()
  for (const [k, v] of Object.entries(filter)) if (v) params.set(k, v)
  if (pages.length) params.set('cursor', pages[pages.length - 1])
  const { data, loading, error } = useQuery((s: string) => shifts.history(new URLSearchParams(s)), params.toString())
  const staff = [
    { value: '', label: 'Tất cả nhân viên' },
    ...(data?.staff ?? []).map(({ id, name }) => ({ value: id, label: name })),
  ]
  const change = (key: keyof typeof filter, value: string) => {
    setPages([])
    setFilter({ ...filter, [key]: value })
  }
  return (
    <section className={panel}>
      <div className="grid gap-3 sm:grid-cols-3">
        <DatePicker
          className="h-11 w-full"
          placeholder="Ngày mở ca"
          clearable
          value={filter.date ? calendarDate(filter.date) : undefined}
          onChange={(date) => change('date', date ? dateKey(date) : '')}
        />
        <FilterDropdown
          icon={Users}
          title="Nhân viên"
          label={staff.find((item) => item.value === filter.cashierId)?.label ?? 'Tất cả nhân viên'}
          value={filter.cashierId}
          options={staff}
          optionsClassName="max-h-64 overflow-y-auto"
          active={!!filter.cashierId}
          onChange={(id) => change('cashierId', id)}
        />
        <FilterDropdown
          icon={ListFilter}
          title="Trạng thái"
          label={statuses.find((item) => item.value === filter.status)?.label ?? 'Tất cả trạng thái'}
          value={filter.status}
          options={statuses}
          active={!!filter.status}
          onChange={(value) => change('status', value)}
        />
      </div>
      {loading
        ? 'Đang tải…'
        : error ||
          (!data?.items.length
            ? 'Chưa có ca phù hợp'
            : data.items.map((s) => (
                <Link
                  key={s.id}
                  to={'?id=' + s.id}
                  className="grid grid-cols-2 gap-2 border-b border-slate-100 py-4 text-sm hover:text-primary-700 md:grid-cols-5"
                >
                  <b>{code(s)}</b>
                  <span>{s.cashier.name}</span>
                  <span>{s.register}</span>
                  <span>{time(s.openedAt)}</span>
                  <b>{status(s)}</b>
                </Link>
              )))}
      <div className="mt-4 flex gap-2">
        {!!pages.length && (
          <Button variant="outline" onClick={() => setPages(pages.slice(0, -1))}>
            Trang trước
          </Button>
        )}
        {data?.next && (
          <Button variant="outline" onClick={() => setPages([...pages, data.next!])}>
            Trang sau
          </Button>
        )}
      </div>
    </section>
  )
}
