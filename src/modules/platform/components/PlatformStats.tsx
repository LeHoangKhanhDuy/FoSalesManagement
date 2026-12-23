import { Building2, CalendarX, CircleCheck, Store } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { cn } from '@/lib/cn'
import type { PlatformState } from '@/modules/platform/hooks/usePlatformPage'

export function PlatformStats({ state }: { state: PlatformState }) {
  const { companies, stores, status } = state
  const cards = [
    { label: 'Tổng công ty', count: companies.length, icon: Building2, color: 'bg-primary-50 text-primary-600' },
    { label: 'Tổng cửa hàng', count: stores.length, icon: Store, color: 'bg-sky-50 text-sky-600' },
    { label: 'Công ty hoạt động', count: companies.filter(c => status(c) === 'Hoạt động').length, icon: CircleCheck, color: 'bg-emerald-50 text-emerald-600' },
    { label: 'Công ty hết hạn', count: companies.filter(c => status(c) === 'Hết hạn').length, icon: CalendarX, color: 'bg-amber-50 text-amber-600' },
  ]
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map(({ label, count, color, icon: Icon }) => (
        <Card key={label} className="flex items-center gap-3 p-4">
          <span className={cn('grid size-12 place-items-center rounded-lg', color)}><Icon className="size-5" /></span>
          <div><p className="text-xs text-slate-500">{label}</p><p className="text-xl font-bold">{count}</p></div>
        </Card>
      ))}
    </div>
  )
}
