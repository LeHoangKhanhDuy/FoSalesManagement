import { canAccessPage } from '@/config/navigation'
import { useAuth } from '@/modules/auth/hooks/useAuth'
import { Link, useSearchParams } from 'react-router-dom'
import { History } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { PATHS } from '@/routes/paths'
import { ShiftHistory } from '@/modules/shifts/components/ShiftHistory'
import { ShiftDetail } from '@/modules/shifts/components/ShiftDetail'
import { Row } from '@/modules/shifts/components/ShiftSummary'
import { useShift } from '@/modules/shifts/hooks/useShift'
import { shifts } from '@/modules/shifts/services/shifts.service'
import { input, panel } from '@/modules/shifts/components/shiftPresentation'

export default function ShiftsPage() {
  const [params] = useSearchParams()
  const history = params.has('history')
  const id = params.get('id') || 'current'
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold uppercase">{history ? 'Lịch sử ca' : 'Kết ca làm việc'}</h1>
        <div className="flex gap-4 text-sm font-semibold">
          <Link to={PATHS.pos} className="py-2 text-primary-700">
            Về POS
          </Link>
          {(history || id !== 'current') && (
            <Link className="py-2 text-primary-700" to={PATHS.shifts}>
              Ca của tôi
            </Link>
          )}
          {!history && (
            <Link
              className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2"
              to="?history"
            >
              <History size={17} />
              Lịch sử ca
            </Link>
          )}
        </div>
      </div>
      {history ? <ShiftHistory /> : <ShiftView key={id} id={id} />}
    </div>
  )
}

function ShiftView({ id }: { id: string }) {
  const { user } = useAuth()
  const { data, loading, error, reload, register, setRegister, settings, cashFloat, busy, run } = useShift(id)
  if (!data && settings.error) return <Button onClick={() => settings.reload()}>Tải lại cài đặt cửa hàng</Button>
  if (loading || (!error && !data && !settings.data)) return <p>Đang tải ca…</p>
  if (error) return <Button onClick={() => reload()}>{error} | Thử lại</Button>
  if (data)
    return (
      <>
        {data.closedAt && id === 'current' && (
          <Button
            variant="outline"
            onClick={() => {
              setRegister(data.register)
              void reload()
            }}
          >
            Mở ca tiếp theo
          </Button>
        )}
        <ShiftDetail key={data.id + String(!!data.closedAt)} s={data} busy={busy} run={run} />
      </>
    )
  return (
    <section className={panel + ' mx-auto mt-10 max-w-md space-y-5'}>
      <h2 className="text-xl font-bold">Mở ca làm việc</h2>
      <label className="block text-sm font-medium">
        Quầy thu ngân
        <input
          className={input + ' mt-1'}
          value={register}
          maxLength={40}
          onChange={(e) => setRegister(e.target.value)}
        />
      </label>
      {cashFloat == null ? (
        <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
          Admin cần thiết lập mức tiền giữ trong két tại{' '}
          {canAccessPage(user?.role, PATHS.settings) ? <Link className="underline" to={PATHS.settings}>
            Cài đặt cửa hàng
          </Link> : 'Cài đặt cửa hàng'}{' '}
          trước khi mở ca.
        </p>
      ) : (
        <Row label="Mức tiền giữ trong két" value={cashFloat} />
      )}
      <Button
        className="w-full"
        loading={busy}
        disabled={!register.trim() || cashFloat == null || settings.loading}
        onClick={() => run(() => shifts.open(register))}
      >
        Mở ca
      </Button>
      <p className="text-sm text-slate-500">Chỉ giao dịch phát sinh sau khi mở ca mới được tính vào ca này.</p>
    </section>
  )
}
