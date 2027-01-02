import { usePlan } from '@/hooks/usePlan'
import { Link, Navigate, useParams } from 'react-router-dom'
import { ArrowLeft, Plus, Users } from 'lucide-react'
import { RefreshButton } from '@/components/common/RefreshButton'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { useAuth } from '@/modules/auth/hooks/useAuth'
import { StoreTeam } from '@/modules/stores/components/StoreTeam'
import { StoreTable } from '@/modules/stores/components/StoreTable'
import { StoreAdministrationForm } from '@/modules/stores/components/StoreAdministrationForm'
import { useStoreAdministration } from '@/modules/stores/hooks/useStoreAdministration'
import { PATHS } from '@/routes/paths'

export default function StoreAdministrationPage() {
  const { storeId } = useParams()
  const { user } = useAuth()
  if (!user || user.role === 'cashier') return <Navigate to={PATHS.pos} replace />
  return <Administration key={storeId} storeId={storeId} admin={user.role === 'admin'} home={user.storeId ?? ''} />
}

function Administration({ admin, home, storeId }: { admin: boolean; home: string; storeId?: string }) {
  const plan = usePlan()
  const page = useStoreAdministration(admin, home, storeId)
  const stores = page.stores.data ?? []
  const error = page.stores.error ?? page.staff.error

  return (
    <section className="flex flex-col gap-4">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-[22px] font-bold tracking-tight text-slate-900 uppercase">{storeId ? 'Nhân viên cửa hàng' : 'Danh sách cửa hàng'}</h1>
        <div className="flex items-center gap-2">
          <RefreshButton onRefresh={page.reload} loading={page.stores.loading || page.staff.loading} />
          {storeId && (
            <Link className="flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-primary-600" to={PATHS.storeAdministration}>
              <ArrowLeft className="size-4" />
              Danh sách cửa hàng
            </Link>
          )}
          {admin && !storeId && plan.canCreate('storeLimit') && plan.canCreate('staffLimit') && (
            <Button leftIcon={<Plus className="size-4" />} onClick={() => page.setEditor({ kind: 'store' })}>
              Thêm cửa hàng
            </Button>
          )}
        </div>
      </header>
      {error ? (
        <EmptyState
          icon={<Users />}
          title="Không tải được dữ liệu"
          description={error}
          action={
            <Button variant="outline" onClick={page.reload}>
              Thử lại
            </Button>
          }
        />
      ) : page.stores.loading && !page.stores.data ? (
        <p role="status" className="p-4 text-sm text-slate-500">
          Đang tải cửa hàng…
        </p>
      ) : storeId ? (
        page.store ? (
          <StoreTeam store={page.store} members={page.staff.data ?? []} admin={admin} loading={page.staff.loading || !page.staff.data} onEdit={page.setEditor} />
        ) : (
          <EmptyState icon={<Users />} title="Không tìm thấy cửa hàng" />
        )
      ) : (
        <Card className="overflow-hidden">{stores.length ? <StoreTable stores={stores} /> : <EmptyState icon={<Users />} title="Chưa có cửa hàng" />}</Card>
      )}
      {page.editor && (
        <StoreAdministrationForm
          editor={page.editor}
          stores={stores}
          admin={admin}
          saving={page.saving}
          onClose={() => !page.saving && page.setEditor(null)}
          onSubmit={page.save}
        />
      )}
    </section>
  )
}
