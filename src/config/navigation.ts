import { allowsPage } from '@/config/plan'
import {
  Clock3,
  Bot,
  Boxes,
  ChartColumn,
  ChartPie,
  LayoutDashboard,
  Package,
  ScanBarcode,
  ReceiptText,
  Settings,
  ShoppingCart,
  Tags,
  TicketPercent,
  TrendingUp,
  Truck,
  Undo2,
  UserRoundCheck,
  Users,
  ShoppingBag,
} from 'lucide-react'
import { PATHS } from '@/routes/paths'
import type { UserRole } from '@/modules/auth/types/auth.types'
import type { NavGroup } from '@/types/navigation'

const cashierPages = new Set<string>([
  PATHS.home,
  PATHS.pos,
  PATHS.customerDisplay,
  PATHS.orders,
  PATHS.returns,
  PATHS.delivery,
  PATHS.receiving,
  PATHS.shifts,
  PATHS.ai,
  PATHS.profile,
])

export function canAccessPage(role: UserRole | undefined, path: string, disabled?: readonly string[]) {
  if (!allowsPage(path, disabled)) return false
  if (role === 'admin' || role === 'manager') return true
  if (role !== 'cashier') return false
  const normalized = path.toLowerCase().replace(/\/+$/, '') || '/'
  return cashierPages.has(normalized) || /^\/receiving\/[^/]+$/.test(normalized)
}

export const REVENUE_ROLES: readonly UserRole[] = ['admin', 'manager']

export const NAVIGATION: NavGroup[] = [
  {
    title: 'Trang chủ',
    items: [
      { label: 'Tổng quan kinh doanh', path: PATHS.dashboard, icon: LayoutDashboard },
      { label: 'Trợ lý AI', path: PATHS.ai, icon: Bot, badge: 'AI' },
    ],
  },
  {
    title: 'Bán hàng',
    items: [
      { label: 'Bán hàng (POS)', path: PATHS.pos, icon: ShoppingCart },
      { label: 'Quản lý đơn hàng', path: PATHS.orders, icon: ReceiptText },
      { label: 'Trả hàng', path: PATHS.returns, icon: Undo2 },
      { label: 'Giao hàng nội bộ', path: PATHS.delivery, icon: ShoppingBag },
      { label: 'Ca làm việc', path: PATHS.shifts, icon: Clock3 },
    ],
  },
  {
    title: 'Hàng hóa & Kho',
    items: [
      { label: 'Quản lý sản phẩm', path: PATHS.products, icon: Package },
      { label: 'Danh mục', path: PATHS.categories, icon: Tags },
      { label: 'Tồn kho', path: PATHS.inventory, icon: Boxes },
      { label: 'Nhận hàng', path: PATHS.receiving, icon: ScanBarcode },
      { label: 'Nhà cung cấp', path: PATHS.suppliers, icon: Truck },
    ],
  },
  {
    title: 'Khách hàng',
    items: [
      { label: 'Khách hàng', path: PATHS.customers, icon: Users },
      { label: 'Khuyến mãi', path: PATHS.promotions, icon: TicketPercent },
    ],
  },
  {
    title: 'Thống kê',
    items: [
      { label: 'Thống kê doanh thu', path: PATHS.revenueReport, roles: REVENUE_ROLES, icon: TrendingUp },
      { label: 'Hàng hóa bán chạy', path: PATHS.productReport, icon: ChartColumn },
      { label: 'Hiệu suất nhân viên', path: PATHS.staffReport, icon: UserRoundCheck },
      { label: 'Báo cáo tổng hợp', path: '/reports', icon: ChartPie },
    ],
  },
  {
    title: 'Hệ thống',
    items: [
      { label: 'Cửa hàng và nhân viên', path: PATHS.storeAdministration, roles: ['admin', 'manager'], icon: Users },
      { label: 'Cài đặt', path: PATHS.settings, icon: Settings },
    ],
  },
]

export const findNavItem = (pathname: string) => {
  for (const group of NAVIGATION) {
    const item = group.items.find((i) => i.path === pathname)
    if (item) return { group, item }
  }
  return null
}

export function navigationFor(role?: UserRole, disabled?: readonly string[]) {
  return NAVIGATION.map((group) => ({
    ...group,
    items: group.items.filter((item) => canAccessPage(role, item.path, disabled) && (!item.roles || (role && item.roles.includes(role)))),
  })).filter((group) => group.items.length > 0)
}
