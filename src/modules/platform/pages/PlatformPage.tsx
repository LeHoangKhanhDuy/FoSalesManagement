import { useState } from 'react'
import { Building2, CalendarDays, KeyRound, LayoutDashboard, LogOut, Plus, ShieldCheck, Store } from 'lucide-react'
import { Logo } from '@/components/common/Logo'
import { Button } from '@/components/ui/Button'
import { useAuth } from '@/modules/auth/hooks/useAuth'
import { PlanList } from '@/modules/platform/components/PlanList'
import { PlanDialog } from '@/modules/platform/components/PlanDialog'
import { PlatformPasswordDialog } from '@/modules/platform/components/PlatformPasswordDialog'
import { PlatformDrawer } from '@/modules/platform/components/PlatformDrawer'
import { PlatformList } from '@/modules/platform/components/PlatformList'
import { PlatformStats } from '@/modules/platform/components/PlatformStats'
import { usePlatformPage } from '@/modules/platform/hooks/usePlatformPage'

const sections = {
  overview: { title: 'Tổng quan hệ thống', icon: LayoutDashboard, subtitle: 'Theo dõi công ty, cửa hàng và tình trạng sử dụng FoSales.' },
  companies: { title: 'Công ty', icon: Building2, subtitle: 'Quản lý thông tin, tài khoản liên hệ và quyền hoạt động của từng công ty.' },
  stores: { title: 'Cửa hàng', icon: Store, subtitle: 'Tra cứu và quản lý các cửa hàng trực thuộc từng công ty.' },
  subscriptions: { title: 'Gói dịch vụ', icon: CalendarDays, subtitle: 'Cấu hình giá, hình thức tính phí và trạng thái cung cấp của từng gói.' },
} as const

function Account() {
  const { user, logout } = useAuth()
  const [changing, setChanging] = useState(false)
  return (
    <div className="flex items-center gap-3">
      <span className="hidden font-semibold sm:inline">{user?.name}</span>
      <Button variant="outline" aria-label="Đổi mật khẩu" title="Đổi mật khẩu" onClick={() => setChanging(true)}>
        <KeyRound className="size-4" />
        <span className="hidden md:inline">Đổi mật khẩu</span>
      </Button>
      {changing && <PlatformPasswordDialog onClose={() => setChanging(false)} />}
      <Button variant="outline" size="icon" aria-label="Đăng xuất" onClick={() => void logout()}><LogOut className="size-4" /></Button>
    </div>
  )
}

export default function PlatformPage() {
  const state = usePlatformPage()
  const { section, selected, branches, companies } = state
  const { title, subtitle } = sections[section]

  return (
    <div className="min-h-screen bg-slate-50 text-sm text-slate-900 lg:flex">
      <aside className="border-r border-slate-100 bg-white p-3 lg:w-[260px] lg:shrink-0">
        <Logo className="px-3 py-2" />
        <p className="mt-5 mb-2 px-3 text-[11px] font-bold tracking-wider text-slate-400 uppercase">Quản trị nền tảng</p>
        <nav className="flex gap-1 overflow-x-auto lg:flex-col">
          {(Object.keys(sections) as Array<keyof typeof sections>).map(key => {
            const { title: label, icon: Icon } = sections[key]
            return (
              <Button key={key} variant={section === key ? 'primary' : 'ghost'} className="justify-start"
                aria-pressed={section === key} leftIcon={<Icon className="size-4" />} onClick={() => state.navigate(key)}>
                {label}
              </Button>
            )
          })}
        </nav>
      </aside>
      <div className="min-w-0 flex-1">
        <header className="flex h-16 items-center justify-between border-b border-slate-100 bg-white px-5">
          <span className="flex items-center gap-2 font-semibold"><ShieldCheck className="size-5 text-primary-600" />Super Admin</span>
          <Account />
        </header>
        <main className="flex flex-col gap-4 p-4 lg:p-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="text-[22px] font-bold tracking-tight uppercase">{title}</h1>
              <p className="text-slate-500">{subtitle}</p>
            </div>
            <Button disabled={state.loading || !!state.error} leftIcon={<Plus className="size-4" />} onClick={state.create}>
              {state.subscriptions ? 'Thêm gói dịch vụ' : branches && companies.length ? 'Thêm cửa hàng' : 'Thêm công ty'}
            </Button>
          </div>
          {state.loading && <p role="status">Đang tải dữ liệu...</p>}
          {state.error && <div role="alert" className="flex items-center gap-3 text-rose-600">
            {state.error}<Button variant="outline" onClick={state.reload}>Thử lại</Button>
          </div>}
          {!state.loading && !state.error && section === 'overview' && <PlatformStats state={state} />}
          {section === 'overview' && <h2 className="font-bold">Danh sách công ty</h2>}
          {!state.loading && !state.error && (state.subscriptions ? <PlanList state={state} /> : <PlatformList state={state} />)}
          {state.action && <PlanDialog state={state} action={state.action} />}
          {selected && <PlatformDrawer key={selected.id || selected.kind} state={state} item={selected} />}
        </main>
      </div>
    </div>
  )
}
