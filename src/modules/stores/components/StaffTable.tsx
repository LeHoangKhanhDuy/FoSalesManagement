import { LoaderCircle, Pencil, Users } from 'lucide-react'
import { EmptyState } from '@/components/ui/EmptyState'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { roleNames, type StaffMember, type StoreSummary } from '@/modules/stores/services/storeAdministration.service'

interface Props {
  rows: StaffMember[]
  stores?: StoreSummary[]
  loading: boolean
  onEdit: (member: StaffMember) => void
}

export function StaffTable({ rows, stores, loading, onEdit }: Props) {
  if (loading) return <p role="status" className="flex items-center justify-center gap-2 py-10 text-sm text-slate-500"><LoaderCircle className="size-4 animate-spin" />Đang tải nhân sự…</p>
  if (!rows.length) return <EmptyState icon={<Users />} title="Chưa có nhân viên" />
  const names = new Map(stores?.map(store => [store.id, store.code + ' | ' + store.name]))
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead className="bg-slate-50 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
          <tr>{['Họ tên', ...(stores ? ['Cửa hàng'] : []), 'Tên đăng nhập', 'Số điện thoại', 'Vai trò', 'Thao tác'].map(label => <th key={label} scope="col" className="px-4 py-3 last:text-right">{label}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map(member => (
            <tr key={member.id} className="transition hover:bg-slate-50/80">
              <td className="px-4 py-3 font-semibold text-slate-800">{member.name}</td>
              {stores && <td className="px-4 py-3">{names.get(member.storeId) ?? '—'}</td>}
              <td className="px-4 py-3">{member.username}</td>
              <td className="px-4 py-3">{member.phone}</td>
              <td className="px-4 py-3"><Badge tone={member.role === 'manager' ? 'primary' : 'neutral'}>{roleNames[member.role]}</Badge></td>
              <td className="px-4 py-3 text-right">
                <Button size="icon-sm" variant="ghost" aria-label={`Chỉnh sửa ${member.name}`} title="Chỉnh sửa" onClick={() => onEdit(member)}><Pencil className="size-4" /></Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
