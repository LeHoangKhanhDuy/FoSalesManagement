import { PATHS } from '@/routes/paths'

export const features = {
  export: 'Xuất Excel',
  delivery: 'Giao hàng nội bộ',
  purchasing: 'Đặt hàng nhà cung cấp',
  receiving: 'Nhận hàng và phiếu nhập',
  suggestions: 'Gợi ý nhập hàng',
  promotions: 'Khuyến mãi và voucher',
  membership: 'Tích điểm và phân hạng',
  shifts: 'Quản lý ca làm việc',
  reports: 'Thống kê và báo cáo',
  display: 'Màn hình khách hàng',
  ai: 'Trợ lý AI',
} as const
export const limits = { storeLimit: 'Cửa hàng', staffLimit: 'Nhân viên và quản lý', productLimit: 'Sản phẩm', monthlyOrderLimit: 'Đơn hàng mỗi tháng' } as const
export type Feature = keyof typeof features
export type Resource = keyof typeof limits
export type PlanRules = Record<Resource, number | null> & { disabledFeatures: Feature[] }

const pages: Record<string, Feature> = {
  '/reports': 'reports',
  [PATHS.delivery]: 'delivery',
  [PATHS.shifts]: 'shifts',
  [PATHS.promotions]: 'promotions',
  [PATHS.receiving]: 'receiving',
  [PATHS.customerDisplay]: 'display',
  [PATHS.ai]: 'ai',
  [PATHS.revenueReport]: 'reports',
  [PATHS.productReport]: 'reports',
  [PATHS.staffReport]: 'reports',
}

export function allowsPage(path: string, disabled: readonly string[] = []) {
  const route = path.toLowerCase().replace(/\/+$/, '')
  const key = route.startsWith(PATHS.receiving + '/') ? 'receiving' : pages[route]
  return !key || !disabled.includes(key)
}
