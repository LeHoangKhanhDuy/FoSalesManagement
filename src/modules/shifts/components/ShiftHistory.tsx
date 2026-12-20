import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { useQuery } from '@/hooks/useQuery'
import { shifts } from '../services/shifts.service'
import { code, time, status, input, panel } from './shiftPresentation'
export function ShiftHistory() {
  const [filter, setFilter] = useState({ date: '', cashierId: '', status: '' })
  const [pages, setPages] = useState<string[]>([])
  const params = new URLSearchParams()
  for (const [k, v] of Object.entries(filter)) if (v) params.set(k, v)
  if (pages.length) params.set('cursor', pages[pages.length - 1])
  const { data, loading, error } = useQuery((s: string) => shifts.history(new URLSearchParams(s)), params.toString())
  const change = (key: string, value: string) => {
    setPages([])
    setFilter({ ...filter, [key]: value })
  }
  return (
    <section className={panel}>
      <div className="grid gap-3 sm:grid-cols-3">
        <input
          aria-label="Ngày mở ca"
          type="date"
          className={input}
          value={filter.date}
          onChange={(e) => change('date', e.target.value)}
        />
        <select
          aria-label="Nhân viên"
          className={input}
          value={filter.cashierId}
          onChange={(e) => change('cashierId', e.target.value)}
        >
          <option value="">Tất cả nhân viên</option>
          {data?.staff.map((u) => (
            <option key={u.id} value={u.id}>
              {u.name}
            </option>
          ))}
        </select>
        <select
          aria-label="Trạng thái"
          className={input}
          value={filter.status}
          onChange={(e) => change('status', e.target.value)}
        >
          <option value="">Tất cả trạng thái</option>
          <option value="open">Đang mở</option>
          <option value="pending">Chờ duyệt</option>
          <option value="closed">Đã đóng</option>
        </select>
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
