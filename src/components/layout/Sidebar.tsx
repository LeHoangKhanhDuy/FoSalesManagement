import { useEffect, useState } from 'react'
import { NavLink } from 'react-router-dom'
import { ChevronLeft, LifeBuoy, X } from 'lucide-react'
import { Logo } from '@/components/common/Logo'
import { navigationFor } from '@/config/navigation'
import { useLocalStorage } from '@/hooks/useLocalStorage'
import { cn } from '@/lib/cn'
import { useAuth } from '@/modules/auth/hooks/useAuth'

interface SidebarProps {
  mobileOpen: boolean
  onCloseMobile: () => void
}

export function Sidebar({ mobileOpen, onCloseMobile }: SidebarProps) {
  const { user } = useAuth()
  const [collapsed, setCollapsed] = useState(false)
  const [supportHidden, setSupportHidden] = useLocalStorage('fosales.sidebar.supportHidden', false)
  const expand = () => setCollapsed(false)

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 64rem)')
    const resetMenu = () => setCollapsed(false)
    desktop.addEventListener('change', resetMenu)
    return () => desktop.removeEventListener('change', resetMenu)
  }, [])

  return (
    <>
      <div
        onClick={onCloseMobile}
        className={cn(
          'fixed inset-0 z-40 bg-slate-900/30 backdrop-blur-[1px] transition-opacity lg:hidden',
          mobileOpen ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
      />
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-[272px] shrink-0 flex-col border-r border-slate-100 bg-white transition-[width,translate] duration-300 ease-in-out motion-reduce:transition-none lg:sticky lg:top-0 lg:h-dvh lg:translate-x-0',
          collapsed && 'lg:w-[68px]',
          mobileOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className={cn('relative flex h-[76px] shrink-0 items-center justify-between transition-[padding] duration-300 motion-reduce:transition-none', collapsed ? 'px-3' : 'px-5')}>
          {collapsed ? (
            <button type="button" onClick={expand} aria-label="Mở rộng menu" className="cursor-pointer">
              <Logo collapsed />
            </button>
          ) : (
            <Logo className="overflow-hidden whitespace-nowrap" />
          )}
          <button
            type="button"
            onClick={() => setCollapsed((current) => !current)}
            aria-expanded={!collapsed}
            aria-label={collapsed ? 'Mở rộng menu' : 'Thu gọn menu'}
            className="absolute -right-3 hidden size-6 cursor-pointer place-items-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-sm transition-colors hover:border-primary-200 hover:text-primary-600 lg:grid"
          >
            <ChevronLeft className={cn('size-4 transition-transform duration-300 motion-reduce:transition-none', collapsed && 'rotate-180')} />
          </button>
          <button
            onClick={onCloseMobile}
            className="grid size-9 cursor-pointer place-items-center rounded-lg text-slate-400 hover:bg-slate-100 lg:hidden"
            aria-label="Đóng menu"
          >
            <X className="size-5" />
          </button>
        </div>

        <nav className="scrollbar-none flex-1 space-y-5 overflow-x-hidden overflow-y-auto px-3 pt-2 pb-4">
          {navigationFor(user?.role).map((group) => (
            <div key={group.title}>
              <p className={cn(
                'overflow-hidden px-3 text-[11px] font-bold tracking-wider whitespace-nowrap text-slate-400 uppercase transition-[height,opacity] duration-300 motion-reduce:transition-none',
                collapsed ? 'h-0 opacity-0' : 'h-6 opacity-100',
              )}>{group.title}</p>
              <ul className="space-y-0.5">
                {group.items.map(({ label, path, icon: Icon, badge }) => (
                  <li key={path}>
                    <NavLink
                      to={path}
                      end
                      title={collapsed ? label : undefined}
                      aria-label={collapsed ? `Mở menu | ${label}` : undefined}
                      onClick={(event) => {
                        if (!collapsed) return onCloseMobile()
                        event.preventDefault()
                        expand()
                      }}
                      className={({ isActive }) =>
                        cn(
                          'group flex h-10 items-center gap-3 overflow-hidden rounded-lg px-3 text-sm font-medium transition-colors',
                          isActive
                            ? 'bg-primary-600 font-semibold text-white shadow-primary'
                            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900',
                        )
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <Icon
                            className={cn(
                              'size-[18px] shrink-0',
                              isActive ? 'text-white' : 'text-slate-400 group-hover:text-primary-600',
                            )}
                          />
                          <span className={cn('flex-1 truncate transition-opacity motion-reduce:transition-none', collapsed && 'opacity-0')}>{label}</span>
                          {!collapsed && badge && (
                            <span
                              className={cn(
                                'rounded-full px-2 py-px text-[10px] font-bold',
                                isActive ? 'bg-white/20 text-white' : 'bg-primary-600 text-white',
                              )}
                            >
                              {badge}
                            </span>
                          )}
                        </>
                      )}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        {supportHidden ? (
          <button
            type="button"
            onClick={() => {
              expand()
              setSupportHidden(false)
            }}
            title="Hiện thẻ hỗ trợ"
            aria-label="Hiện thẻ hỗ trợ"
            className="m-3 grid size-10 shrink-0 cursor-pointer place-items-center rounded-lg text-slate-400 transition-colors hover:bg-primary-50 hover:text-primary-600"
          >
            <LifeBuoy className="size-5" />
          </button>
        ) : (
          <div className={cn(
            'relative m-3 shrink-0 overflow-hidden bg-gradient-to-br from-primary-600 to-primary-800 text-white transition-[padding,border-radius] duration-300 motion-reduce:transition-none',
            collapsed ? 'rounded-lg p-2.5' : 'rounded-2xl p-4',
          )}>
            <div className="absolute -top-6 -right-6 size-24 rounded-full bg-white/10" />
            <div className="absolute -right-2 -bottom-10 size-20 rounded-full bg-white/10" />
            <LifeBuoy className="size-5" />
            {collapsed ? (
              <button
                type="button"
                onClick={expand}
                aria-label="Mở menu hỗ trợ"
                title="Cần hỗ trợ?"
                className="absolute inset-0 cursor-pointer hover:bg-white/10"
              />
            ) : (
              <button
                type="button"
                onClick={() => setSupportHidden(true)}
                title="Ẩn thẻ hỗ trợ"
                aria-label="Ẩn thẻ hỗ trợ"
                className="absolute top-2 right-2 grid size-8 cursor-pointer place-items-center rounded-lg transition-colors hover:bg-white/20"
              >
                <X className="size-4" />
              </button>
            )}
            <div
              inert={collapsed}
              className={cn(
                'grid transition-[grid-template-rows,opacity] duration-300 motion-reduce:transition-none',
                collapsed ? 'grid-rows-[0fr] opacity-0' : 'grid-rows-[1fr] opacity-100',
              )}
            >
              <div className="overflow-hidden whitespace-nowrap">
                <p className="mt-2 text-sm font-bold">Cần hỗ trợ?</p>
                <p className="mt-0.5 text-xs text-primary-100">Đội ngũ FoTech luôn sẵn sàng 24/7</p>
                <button className="relative mt-3 h-8 w-full cursor-pointer rounded-lg bg-white text-xs font-semibold text-primary-700 hover:bg-primary-50">
                  Liên hệ ngay
                </button>
              </div>
            </div>
          </div>
        )}
      </aside>
    </>
  )
}
