import type { Plan } from '@/modules/platform/types/platform.types'

export const asDate = (value?: string | null) => value ? new Date(value + 'T00:00:00') : undefined

export const displayDate = (value: string | null) => value?.split('-').reverse().join('/') ?? 'Chưa cấu hình'

export const todayVN = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date())

export function planStatus(plan: Plan, today: string) {
  if (!plan.active) return 'Ngừng cung cấp'
  if (!plan.startDate || !plan.endDate) return 'Chưa cấu hình'
  if (plan.startDate > today) return 'Chưa bắt đầu'
  if (plan.endDate < today) return 'Đã kết thúc'
  return 'Đang cung cấp'
}
