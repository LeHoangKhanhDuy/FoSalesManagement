import { http } from '@/lib/http'
import type { Shift, ShiftHistoryPage } from '@/modules/shifts/types/shifts.types'

const base = '/api/shifts'
export const shifts = {
  get: (id = 'current') => http.get<Shift | null>(base + '/' + id),
  history: (params: URLSearchParams) => http.get<ShiftHistoryPage>(base + '?' + params),
  open: (register: string) => http.post<Shift>(base, { register }),
  change: (s: Shift, action: 'reserve' | 'entries' | 'draft' | 'close' | 'approve', fields: object = {}) => {
    const url = base + '/' + s.id + '/' + action
    const body = { ...fields, version: s.version }
    return action === 'draft' ? http.put<Shift>(url, body) : http.post<Shift>(url, body)
  },
}
