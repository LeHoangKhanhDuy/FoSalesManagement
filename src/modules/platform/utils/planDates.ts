import type { Plan } from '@/modules/platform/types/platform.types'

export const asDate = (value?: string | null) => value ? new Date(value + 'T00:00:00') : undefined

export const displayDate = (value: string | null) => value?.split('-').reverse().join('/') ?? 'Chưa thiết lập'

export const todayVN = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date())

export const cycles = { free: 'Miễn phí', monthly: 'Theo tháng', yearly: 'Theo năm' } as const

export function planStatus(plan: Plan) {
  if (!plan.active) return 'Ngừng cung cấp'
  return plan.billingCycle ? 'Đang cung cấp' : 'Chưa cấu hình'
}
