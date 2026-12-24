import { http } from '@/lib/http'
import type { Entity, Plan } from '@/modules/platform/types/platform.types'

export type AdminInput = { phone?: string; newPassword?: string } | {
  username: string
  phone: string
  password: string
}

interface SavedEntity {
  id: string
  logoVersion?: string | null
}

function companyBody(company: Entity & { kind: 'company' }, admin: AdminInput | undefined, logo?: File | null) {
  const { name, plan, active, email, startDate, expires } = company
  const fields = { ...admin, name, active, email, ...(!company.id && { plan }), ...(startDate && { startDate, expires }) }
  if (!logo) return logo === null ? { ...fields, removeLogo: true } : fields
  const form = new FormData()
  form.append('company', JSON.stringify(fields))
  form.append('logo', logo)
  return form
}

const base = '/api/platform'

export const platformApi = {
  plans: () => http.get<Plan[]>(base + '/plans'),
  savePlan(data: Omit<Plan, 'id' | '_count'>, id?: string) {
    return id ? http.patch(base + '/plans/' + id, data) : http.post(base + '/plans', data)
  },
  renew: (id: string, plan: string, startDate: string, expires: string) => http.post(base + '/companies/' + id + '/renew', { plan, startDate, expires }),
  cancel: (id: string) => http.post(base + '/companies/' + id + '/cancel'),
  list: () => http.get<Entity[]>(base),
  save(item: Entity, admin?: AdminInput, logo?: File | null) {
    const { kind, id, ...fields } = item
    const url = base + (kind === 'company' ? '/companies' : '/stores')
    const body = item.kind === 'company' ? companyBody(item, admin, logo) : fields
    return id ? http.patch<SavedEntity>(url + '/' + id, body) : http.post<SavedEntity>(url, body)
  },
}
