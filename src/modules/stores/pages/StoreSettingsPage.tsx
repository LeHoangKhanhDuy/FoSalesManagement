import { FullscreenButton } from '@/components/common/FullscreenButton'
import { RetryButton } from '@/components/common/RetryButton'
import { Card, CardHeader } from '@/components/ui/Card'
import { StoreSettingsForm } from '@/modules/stores/components/StoreSettingsForm'
import { useStoreSettings } from '@/modules/stores/hooks/useStoreSettings'

export default function StoreSettingsPage() {
  const { store, error, reload, revision, ...form } = useStoreSettings()

  return (
    <section className="flex flex-col gap-4">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight text-slate-900 uppercase">Cài đặt cửa hàng</h1>
          <p className="text-sm text-slate-500">Cấu hình thông tin cửa hàng và các tùy chọn hệ thống</p>
        </div>
        <FullscreenButton />
      </header>

      {error ? (
        <Card role="alert" className="flex flex-col items-center gap-3 py-16 text-sm text-slate-600">
          {error}
          <RetryButton onClick={reload} />
        </Card>
      ) : store ? (
        <Card className="grid items-center xl:grid-cols-3">
          <div className="min-w-0 xl:col-span-2">
            <CardHeader title="Thông tin cửa hàng" description="Thông tin liên hệ, hóa đơn và quy định bán hàng" />
            <StoreSettingsForm key={revision} store={store} {...form} />
          </div>
          <img src="/FoSale_Example.png" alt="" width={1312} height={1199} decoding="async" className="hidden w-full max-w-lg justify-self-center p-5 xl:block" />
        </Card>
      ) : (
        <Card role="status" className="h-96 animate-pulse"><span className="sr-only">Đang tải thông tin cửa hàng…</span></Card>
      )}
    </section>
  )
}
