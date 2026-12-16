import { http } from '@/lib/http'

export interface StoreSummary { id: string; code: string; name: string }
export interface StaffMember {
  id: string
  username: string
  name: string
  phone: string
  role: 'cashier' | 'manager'
  storeId: string
}
export const roleNames = { manager: 'Quản lý cửa hàng', cashier: 'Nhân viên' }
const base = '/api/stores'
export const administration = {
  list: () => http.get<StoreSummary[]>(base),
  staff: (storeId: string) => http.get<StaffMember[]>(`${base}/${storeId}/staff`),
  saveStore: (data: Pick<StoreSummary, 'code' | 'name'>, id?: string) => id
    ? http.patch<StoreSummary>(`${base}/${id}`, data)
    : http.post<StoreSummary>(base, data),
  createStaff: (storeId: string, data: Pick<StaffMember, 'name' | 'phone' | 'role'> & { password: string }) =>
    http.post<StaffMember>(`${base}/${storeId}/staff`, data),
  updateStaff: (member: StaffMember, changes: Partial<Pick<StaffMember, 'role' | 'storeId' | 'name' | 'phone'>>) =>
    http.patch<StaffMember>(`${base}/${member.storeId}/staff/${member.id}`, changes),
}
