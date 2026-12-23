import { Navigate } from 'react-router-dom'
import { Plus, Users } from 'lucide-react'
import { RefreshButton } from '@/components/common/RefreshButton'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { useAuth } from '@/modules/auth/hooks/useAuth'
import { StoreTeam } from '@/modules/stores/components/StoreTeam'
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
  const visible = page.allStores ? stores : stores.filter(store => store.id === page.selected)
  const teams = new Map(visible.map(store => [store.id, [] as NonNullable<typeof page.staff.data>]))
  for (const member of page.staff.data ?? []) teams.get(member.storeId)?.push(member)
  const error = page.stores.error ?? page.staff.error

  return (
    <section className="flex flex-col gap-4">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-[22px] font-bold tracking-tight text-slate-900 uppercase">Cửa hàng và nhân viên</h1>
        <div className="flex items-center gap-2">
          <RefreshButton onRefresh={page.reload} loading={page.stores.loading || page.staff.loading} />
          {admin && <Button leftIcon={<Plus className="size-4" />} onClick={() => page.setEditor({ kind: 'store' })}>Thêm cửa hàng</Button>}
        </div>
      </header>
      <Card className="overflow-hidden">
        <StoreToolbar allStores={page.allStores} stores={stores} selected={page.store} admin={admin} onSelect={page.setSelected} />
        {error ? <EmptyState icon={<Users />} title="Không tải được dữ liệu" description={error}
          action={<Button variant="outline" onClick={page.reload}>Thử lại</Button>} /> :
          !home && !stores.length ? <EmptyState icon={<Users />} title="Tạo cửa hàng đầu tiên" description="Chọn Thêm cửa hàng để bắt đầu quản lý cửa hàng và nhân viên của công ty." /> :
          null}
      </Card>
      {!error && visible.map(store => (
        <StoreTeam key={store.id} store={store} members={teams.get(store.id) ?? []}
          admin={admin} loading={page.staff.loading} onEdit={page.setEditor} />
      ))}
      {page.editor && <StoreAdministrationForm editor={page.editor} stores={stores} admin={admin}
        saving={page.saving} onClose={() => !page.saving && page.setEditor(null)} onSubmit={page.save} />}
    </section>
  )
}
