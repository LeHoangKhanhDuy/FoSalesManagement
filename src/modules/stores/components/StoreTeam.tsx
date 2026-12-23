import { Pencil, UserPlus } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { StaffTable } from '@/modules/stores/components/StaffTable'
import type { Editor } from '@/modules/stores/hooks/useStoreAdministration'
import type { StaffMember, StoreSummary } from '@/modules/stores/services/storeAdministration.service'

interface Props {
  store: StoreSummary
  members: StaffMember[]
  admin: boolean
  loading: boolean
  onEdit: (editor: Editor) => void
}

export function StoreTeam({ store, members, admin, loading, onEdit }: Props) {
  const employees = members.filter(member => member.role === 'cashier')
  const edit = (member?: StaffMember) => onEdit({ kind: 'staff', storeId: store.id, member })

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 p-4">
        <div>
          <h2 className="font-bold text-slate-900">{store.code} · {store.name}</h2>
          <p className="text-sm text-slate-500">{store.address}</p>
        </div>
        {admin && <Button variant="outline" leftIcon={<Pencil className="size-4" />} onClick={() => onEdit({ kind: 'store', store })}>Sửa cửa hàng</Button>}
      </div>
      {admin && !loading && members.filter(member => member.role === 'manager').map(manager => (
        <div key={manager.id} className="flex flex-wrap items-center gap-3 border-t border-slate-100 px-4 py-2 text-sm">
          <span className="font-semibold">Quản lý cửa hàng</span>
          <span>{manager.name} · {manager.username} · {manager.phone}</span>
          <Button className="ml-auto" size="icon-sm" variant="ghost" aria-label={'Sửa tài khoản ' + manager.username} onClick={() => edit(manager)}><Pencil className="size-4" /></Button>
        </div>
      ))}
      <div className="flex items-center justify-between border-t border-slate-100 p-4">
        <h3 className="text-sm font-semibold">Nhân viên{!loading && ' (' + employees.length + ')'}</h3>
        {admin && <Button variant="outline" leftIcon={<UserPlus className="size-4" />} onClick={() => edit()}>Thêm nhân viên</Button>}
      </div>
      <StaffTable rows={employees} loading={loading} onEdit={edit} />
    </Card>
  )
}
