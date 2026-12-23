import { useState, type FormEvent } from 'react'
import { DatePicker } from '@/components/ui/DatePicker'
import { asDate } from '@/modules/platform/utils/planDates'
import { Button } from '@/components/ui/Button'
import { Field, inputClass } from '@/components/ui/FormField'
import { Modal } from '@/components/ui/Modal'
import { formatNumber, parseNumber } from '@/lib/format'
import { SubscriptionFields } from '@/modules/platform/components/SubscriptionFields'
import type { PlatformState } from '@/modules/platform/hooks/usePlatformPage'
import type { PlanAction } from '@/modules/platform/types/platform.types'

export function PlanDialog({ state, action }: { state: PlatformState; action: PlanAction }) {
  const [error, setError] = useState('')
  const [price, setPrice] = useState<number | null>(action.kind === 'configure' ? action.plan?.price ?? null : null)
  const plan = action.kind === 'configure' ? action.plan : undefined
  const [start, setStart] = useState(() => asDate(plan?.startDate))
  const [end, setEnd] = useState(() => asDate(plan?.endDate))
  const cancel = action.kind === 'cancel'
  const title = action.kind === 'configure' ? (action.plan ? 'Chỉnh sửa gói dịch vụ' : 'Thêm gói dịch vụ')
    : cancel ? 'Hủy gói dịch vụ' : action.company.cancelled ? 'Đăng ký lại gói' : 'Gia hạn gói dịch vụ'
  const close = () => { if (!state.saving) state.setAction(undefined) }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    if (action.kind === 'configure') {
      if (price === null || price > 2147483647) return setError('Giá gói phải từ 0đ đến 2.147.483.647đ.')
      if (!start || !end) return setError('Vui lòng chọn ngày bắt đầu và ngày kết thúc.')
      if (end < start) return setError('Ngày kết thúc không được trước ngày bắt đầu.')
      form.set('startDate', start.toLocaleDateString('sv-SE'))
      form.set('endDate', end.toLocaleDateString('sv-SE'))
      form.set('price', String(price))
    }
    const result = await state.submitAction(action, form)
    setError(result ?? '')
  }

  return (
    <Modal open title={title} onClose={close} footer={<>
      <Button variant="outline" disabled={state.saving} onClick={close}>Đóng</Button>
      <Button type="submit" form="plan-form" loading={state.saving} variant={cancel ? 'danger' : 'primary'}>
        {cancel ? 'Xác nhận hủy gói' : 'Lưu thay đổi'}
      </Button>
    </>}>
      <form id="plan-form" className="space-y-4" onSubmit={submit}>
        {action.kind === 'configure' ? <>
          <Field label="Tên gói" required>
            <input name="name" required maxLength={40} defaultValue={action.plan?.name} className={inputClass()} />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Giá gói" required className="sm:col-span-2">
              <div className="relative">
                <input
                  aria-label="Giá gói"
                  inputMode="numeric"
                  required
                  placeholder="0"
                  value={price === null ? '' : formatNumber(price)}
                  onChange={({ target }) => setPrice(/\d/.test(target.value) ? parseNumber(target.value) : null)}
                  className={inputClass() + ' pr-8 text-right font-semibold'}
                />
                <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-sm text-slate-400">đ</span>
              </div>
            </Field>
            <Field label="Ngày bắt đầu" required>
              <DatePicker value={start} onChange={date => {
                setStart(date)
                if (date && end && date > end) setEnd(undefined)
              }} placeholder="Chọn ngày bắt đầu" />
            </Field>
            <Field label="Ngày kết thúc" required>
              <DatePicker value={end} onChange={setEnd} minDate={start} align="end" placeholder="Chọn ngày kết thúc" />
            </Field>
          </div>
          <label className="flex cursor-pointer items-center gap-2">
            <input type="checkbox" name="active" defaultChecked={action.plan?.active ?? true} className="size-4 accent-primary-600" />
            Đang cung cấp
          </label>
          <p className="text-xs text-slate-500">Ngừng cung cấp sẽ chặn đăng ký và gia hạn. Các công ty đang dùng vẫn giữ thời hạn hiện tại.</p>
        </> : <>
          <div className="rounded-lg bg-slate-50 p-4">
            <p className="font-semibold">{action.company.name}</p>
            <p className="text-slate-500">{action.company.plan} · {action.company.cancelled ? 'Đã hủy' :
              'Hết hạn ' + action.company.expires.split('-').reverse().join('/')}</p>
          </div>
          {cancel ? <p>Toàn bộ cửa hàng của công ty sẽ ngừng truy cập ngay khi hủy gói. Dữ liệu vẫn được giữ lại.</p>
            : <SubscriptionFields plans={state.plans} company={action.company} />}
        </>}
        {error && <p role="alert" className="text-sm text-rose-600">{error}</p>}
      </form>
    </Modal>
  )
}
