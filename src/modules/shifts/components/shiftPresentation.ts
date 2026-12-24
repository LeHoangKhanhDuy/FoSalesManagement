import { formatDateTime } from '@/lib/format'
import type { ShiftRow } from '@/modules/shifts/types/shifts.types'

export const code = (s: ShiftRow) => 'CA' + String(s.number).padStart(5, '0')
export const time = (date: string) => formatDateTime(new Date(date))
export const status = (s: ShiftRow) => (!s.closedAt ? 'Đang mở' : s.approvedAt ? 'Đã kết ca' : 'Chờ duyệt')

export const panel = 'rounded-lg bg-white p-5'
export const input =
  'w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100'
