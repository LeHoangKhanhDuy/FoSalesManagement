import { ChevronRight } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { Badge } from '@/components/ui/Badge'
import type { StoreSummary } from '@/modules/stores/services/storeAdministration.service'
import { PATHS } from '@/routes/paths'

export function StoreTable({ stores }: { stores: StoreSummary[] }) {
  const navigate = useNavigate()
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[800px] text-left text-sm">
        <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          <tr>{['STT', 'Mã cửa hàng', 'Tên cửa hàng', 'Địa chỉ', 'Số điện thoại', 'Trạng thái', ''].map(label => (
            <th key={label} scope="col" className="px-4 py-3">{label}</th>
          ))}</tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {stores.map((store, index) => {
            const path = PATHS.storeAdministration + '/' + store.id
            const active = store.status === 'active'
            return (
              <tr key={store.id} className="cursor-pointer transition hover:bg-slate-50" onClick={() => navigate(path)}>
                <td className="px-4 py-4 text-slate-500">{index + 1}</td>
                <td className="px-4 py-4 font-semibold">{store.code}</td>
                <td className="px-4 py-4">
                  <Link to={path} onClick={event => event.stopPropagation()} className="font-semibold hover:text-primary-600">{store.name}</Link>
                </td>
                <td className="px-4 py-4">{store.address || '—'}</td>
                <td className="px-4 py-4">{store.phone || '—'}</td>
                <td className="px-4 py-4"><Badge dot tone={active ? 'success' : 'neutral'}>{active ? 'Hoạt động' : 'Tạm khóa'}</Badge></td>
                <td className="px-4 py-4"><ChevronRight className="size-4 text-slate-400" /></td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
