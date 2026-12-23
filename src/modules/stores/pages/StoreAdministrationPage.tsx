import { Navigate } from 'react-router-dom'
import { Plus, Users } from 'lucide-react'
import { RefreshButton } from '@/components/common/RefreshButton'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { useAuth } from '@/modules/auth/hooks/useAuth'
import { StaffTable } from '@/modules/stores/components/StaffTable'
import { StoreToolbar } from '@/modules/stores/components/StoreToolbar'
import { StoreAdministrationForm } from '@/modules/stores/components/StoreAdministrationForm'
import { useStoreAdministration } from '@/modules/stores/hooks/useStoreAdministration'
import { PATHS } from '@/routes/paths'

export default function StoreAdministrationPage() {
  const { user } = useAuth()
  if (!user || user.role === 'cashier') return <Navigate to={PATHS.pos} replace />
  return <Administration admin={user.role === 'admin'} home={user.storeId ?? ''} />
}

function Administration({ admin, home }: { admin: boolean; home: string }) {
  const page = useStoreAdministration(admin, home)
  const stores = page.stores.data ?? []
  const error = page.stores.error ?? page.staff.error

  return (
    <section className="flex flex-col gap-4">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-[22px] font-bold tracking-tight text-slate-900 uppercase">Cửa hàng và nhân viên</h1>
        <div className="flex items-center gap-2">
          <RefreshButton onRefresh={page.reload} loading={page.stores.loading || page.staff.loading} />
          {admin && <Button disabled={!stores.length} leftIcon={<Plus className="size-4" />} onClick={() => page.setEditor({ kind: 'staff' })}>Thêm nhân viên</Button>}
        </div>
      </header>
      <Card className="overflow-hidden">
        <StoreToolbar allStores={page.allStores} stores={stores} selected={page.store} admin={admin} onSelect={page.setSelected} onEdit={page.setEditor} />
        {error ? <EmptyState icon={<Users />} title="Không tải được dữ liệu" description={error}
          action={<Button variant="outline" onClick={page.reload}>Thử lại</Button>} /> :
          !home && !stores.length ? <EmptyState icon={<Users />} title="Tạo cửa hàng đầu tiên" description="Chọn Thêm cửa hàng để bắt đầu quản lý cửa hàng và nhân viên của công ty." /> :
          <StaffTable stores={page.allStores ? stores : undefined} rows={page.staff.data?.filter(member => page.allStores || member.storeId === page.selected) ?? []}
            loading={page.staff.loading} onEdit={member => page.setEditor({ kind: 'staff', member })} />}
      </Card>
      {page.editor && <StoreAdministrationForm editor={page.editor} stores={stores} selected={page.allStores ? home : page.selected} admin={admin}
        saving={page.saving} onClose={() => !page.saving && page.setEditor(null)} onSubmit={page.save} />}
    </section>
  )
}
