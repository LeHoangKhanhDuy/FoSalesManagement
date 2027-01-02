import { usePlan } from '@/hooks/usePlan'
import { useState } from 'react'
import { Pencil, QrCode, UserPlus } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { PaymentSettingsModal } from '@/modules/stores/components/PaymentSettingsModal'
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
  const plan = usePlan()
  const [paymentOpen, setPaymentOpen] = useState(false)
  const managers = members.filter((member) => member.role === 'manager')
  const employees = members.filter((member) => member.role === 'cashier')
  const edit = (member?: StaffMember) => onEdit({ kind: 'staff', storeId: store.id, member })

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 p-4">
        <div>
          <h2 className="font-bold text-slate-900">
            {store.code} | {store.name}
          </h2>
          <p className="text-sm text-slate-500">{store.address}</p>
        </div>
        {admin && !loading && managers.length > 0 && (
          <div className="min-w-0 text-sm sm:ml-auto">
            <p className="text-xs font-medium text-slate-500">Quản lý cửa hàng</p>
            {managers.map((manager) => (
              <div key={manager.id} className="flex items-center gap-2">
                <span className="break-all">{[manager.name !== store.name && manager.name, manager.username, manager.phone].filter(Boolean).join(' | ')}</span>
                {managers.length > 1 && (
                  <Button size="icon-sm" variant="ghost" aria-label={'Sửa ' + manager.username} onClick={() => edit(manager)}>
                    <Pencil className="size-4" />
                  </Button>
                )}
              </div>
            ))}
          </div>
        )}
        {admin && plan.qrEnabled && (
          <Button variant="outline" leftIcon={<QrCode className="size-4" />} onClick={() => setPaymentOpen(true)}>
            Cài đặt thanh toán
          </Button>
        )}
        {admin && (
          <Button
            variant="outline"
            disabled={loading}
            leftIcon={<Pencil className="size-4" />}
            onClick={() => onEdit({ kind: 'store', store, manager: managers.length === 1 ? managers[0] : undefined })}
          >
            Cấu hình cửa hàng
          </Button>
        )}
      </div>
      <div className="flex items-center justify-between border-t border-slate-100 p-4">
        <h3 className="text-sm font-semibold">Nhân viên{!loading && ' (' + employees.length + ')'}</h3>
        {admin && plan.canCreate('staffLimit') && (
          <Button variant="outline" leftIcon={<UserPlus className="size-4" />} onClick={() => edit()}>
            Thêm nhân viên
          </Button>
        )}
      </div>
      <StaffTable rows={employees} loading={loading} onEdit={edit} />
      {admin && paymentOpen && <PaymentSettingsModal store={store} onClose={() => setPaymentOpen(false)} />}
    </Card>
  )
}
