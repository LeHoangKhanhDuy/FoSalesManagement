import { useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/Button'
import { Field, inputClass } from '@/components/ui/FormField'
import { Modal } from '@/components/ui/Modal'
import { SubscriptionFields } from '@/modules/platform/components/SubscriptionFields'
import type { PlatformState } from '@/modules/platform/hooks/usePlatformPage'
import type { PlanAction } from '@/modules/platform/types/platform.types'

export function PlanDialog({ state, action }: { state: PlatformState; action: PlanAction }) {
  const [error, setError] = useState('')
  const cancel = action.kind === 'cancel'
  const title = action.kind === 'configure' ? (action.plan ? 'Chỉnh sửa gói dịch vụ' : 'Thêm gói dịch vụ')
    : cancel ? 'Hủy gói dịch vụ' : action.company.cancelled ? 'Đăng ký lại gói' : 'Gia hạn gói dịch vụ'
  const close = () => { if (!state.saving) state.setAction(undefined) }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const result = await state.submitAction(action, new FormData(event.currentTarget))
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
          <div className="grid grid-cols-2 gap-3">
            <Field label="Giá gói (đ)" required>
              <input type="number" min={0} max={2147483647} required name="price" defaultValue={action.plan?.price ?? ''} className={inputClass()} />
            </Field>
            <Field label="Thời hạn (ngày)" required>
              <input type="number" min={1} max={36500} required name="days" defaultValue={action.plan?.days ?? ''} className={inputClass()} />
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
