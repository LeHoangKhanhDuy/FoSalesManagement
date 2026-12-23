import { http } from '@/lib/http'

export interface StoreSummary { id: string; code: string; name: string; address: string | null; phone: string | null; status: 'active' | 'inactive' }
interface StoreInput { name: string; code: string; address: string }
interface StoreEdit extends StoreInput {
  manager?: Pick<StaffMember, 'id' | 'name' | 'phone'> & { newPassword?: string }
}
interface BranchLogin { username: string; password: string; phone: string }
export type StaffChanges = Partial<Pick<StaffMember, 'storeId' | 'name' | 'phone'>> & { newPassword?: string }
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
  createStore: (data: StoreInput & BranchLogin) => http.post<StoreSummary>(base, data),
  editStore: (id: string, data: StoreEdit) => http.patch<StoreSummary>(base + '/' + id, data),
  createStaff: (storeId: string, data: Pick<StaffMember, 'name' | 'phone'> & { password: string; role: 'cashier' }) =>
    http.post<StaffMember>(`${base}/${storeId}/staff`, data),
  updateStaff: (member: StaffMember, changes: StaffChanges) =>
    http.patch<StaffMember>(`${base}/${member.storeId}/staff/${member.id}`, changes),
}
