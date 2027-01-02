import { PlanRulesFields } from '@/modules/platform/components/PlanRulesFields'
import { PlanPayments } from '@/modules/platform/components/PlanPayments'
import { useState, type FormEvent } from 'react'
import { ChoiceField } from '@/components/ui/ChoiceField'
import { cycles } from '@/modules/platform/utils/planDates'
import { Button } from '@/components/ui/Button'
import { Field, inputClass } from '@/components/ui/FormField'
import { Drawer } from '@/components/ui/Drawer'
import { Modal } from '@/components/ui/Modal'
import { formatNumber, parseNumber } from '@/lib/format'
import { SubscriptionFields } from '@/modules/platform/components/SubscriptionFields'
import type { PlatformState } from '@/modules/platform/hooks/usePlatformPage'
import type { PlanAction } from '@/modules/platform/types/platform.types'

export function PlanDialog({ state, action }: { state: PlatformState; action: PlanAction }) {
  const [error, setError] = useState('')
  const [price, setPrice] = useState<number | null>(action.kind === 'configure' ? (action.plan?.price ?? null) : null)
  const [cycle, setCycle] = useState<string>(action.kind === 'configure' ? (action.plan?.billingCycle ?? 'free') : 'free')
  const Container = action.kind === 'configure' ? Drawer : Modal
  const cancel = action.kind === 'cancel'
  const title =
    action.kind === 'configure'
      ? action.plan
        ? 'Chỉnh sửa gói dịch vụ'
        : 'Thêm gói dịch vụ'
      : cancel
        ? 'Hủy gói dịch vụ'
        : action.company.cancelled
          ? 'Đăng ký lại gói'
          : 'Gia hạn gói dịch vụ'
  const close = () => {
    if (!state.saving) state.setAction(undefined)
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    if (action.kind === 'configure') {
      if (cycle !== 'free' && (!price || price > 2147483647)) return setError('Giá gói phải từ 1đ đến 2.147.483.647đ.')
      form.set('price', cycle === 'free' ? '0' : String(price))
    }
    const result = await state.submitAction(action, form)
    setError(result ?? '')
  }

  return (
    <Container
      open
      title={title}
      onClose={close}
      footer={
        <>
          <Button variant="outline" disabled={state.saving} onClick={close}>
            Đóng
          </Button>
          <Button type="submit" form="plan-form" loading={state.saving} variant={cancel ? 'danger' : 'primary'}>
            {cancel ? 'Xác nhận hủy gói' : 'Lưu thay đổi'}
          </Button>
        </>
      }
    >
      <form id="plan-form" className="space-y-4" onSubmit={submit}>
        {action.kind === 'configure' ? (
          <>
            <Field label="Tên gói" required>
              <input name="name" required maxLength={40} defaultValue={action.plan?.name} className={inputClass()} />
            </Field>
            <div className="grid gap-3 sm:grid-cols-2">
              <ChoiceField
                label="Hình thức tính phí"
                name="billingCycle"
                initial={cycle}
                onChange={setCycle}
                options={Object.entries(cycles).map(([value, label]) => ({ value, label }))}
              />
              <Field label="Giá gói" required={cycle !== 'free'}>
                <div className="relative">
                  <input
                    aria-label="Giá gói"
                    inputMode="numeric"
                    required
                    placeholder="0"
                    disabled={cycle === 'free'}
                    value={cycle === 'free' ? '0' : price === null ? '' : formatNumber(price)}
                    onChange={({ target }) => setPrice(/\d/.test(target.value) ? parseNumber(target.value) : null)}
                    className={inputClass() + ' pr-8 text-right font-semibold'}
                  />
                  <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-sm text-slate-400">đ</span>
                </div>
              </Field>
            </div>
            <PlanPayments plan={action.plan} />
            <PlanRulesFields plan={action.plan} />
            <label className="flex cursor-pointer items-center gap-2">
              <input type="checkbox" name="active" defaultChecked={action.plan?.active ?? true} className="size-4 accent-primary-600" />
              Đang cung cấp
            </label>
            <p className="text-xs text-slate-500">Ngừng cung cấp sẽ chặn đăng ký và gia hạn. Các công ty đang dùng vẫn giữ thời hạn hiện tại.</p>
          </>
        ) : (
          <>
            <div className="rounded-lg bg-slate-50 p-4">
              <p className="font-semibold">{action.company.name}</p>
              <p className="text-slate-500">
                {action.company.plan} | {action.company.cancelled ? 'Đã hủy' : 'Hết hạn ' + action.company.expires.split('-').reverse().join('/')}
              </p>
            </div>
            {cancel ? (
              <p>Toàn bộ cửa hàng của công ty sẽ ngừng truy cập ngay khi hủy gói. Dữ liệu vẫn được giữ lại.</p>
            ) : (
              <SubscriptionFields plans={state.plans} company={action.company} />
            )}
          </>
        )}
        {error && (
          <p role="alert" className="text-sm text-rose-600">
            {error}
          </p>
        )}
      </form>
    </Container>
  )
}
