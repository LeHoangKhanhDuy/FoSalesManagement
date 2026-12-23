import { useState, type FormEvent } from 'react'
import { Drawer } from '@/components/ui/Drawer'
import { Button } from '@/components/ui/Button'
import { Field, inputClass } from '@/components/ui/FormField'
import type { PlatformState } from '@/modules/platform/hooks/usePlatformPage'
import type { Entity } from '@/modules/platform/types/platform.types'

export function PlatformDrawer({ state, item }: { state: PlatformState; item: Entity }) {
  const [error, setError] = useState('')
  const { companies, stores, editing, close, open, save, navigate } = state
  const company = item.kind === 'company'
  const title = (item.id ? 'Chỉnh sửa ' : 'Thêm ') + (company ? 'công ty' : 'cửa hàng')
  const linked = stores.filter(s => s.companyId === item.id)

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const get = (key: string) => String(form.get(key) ?? '').trim()
    const name = get('name')
    const active = form.has('active')
    if (!name || (!company && (!get('code') || !get('address')))) {
      return setError('Vui lòng nhập đầy đủ thông tin bắt buộc.')
    }
    const result = save(item.kind === 'company'
      ? { ...item, name, active, email: get('email'), plan: get('plan'), expires: get('expires') }
      : { ...item, name, active, companyId: item.id ? item.companyId : get('companyId'), code: get('code'), address: get('address') })
    setError(result ?? '')
  }

  const details = item.kind === 'company'
    ? [['Email quản trị', item.email], ['Gói dịch vụ', item.plan], ['Ngày hết hạn', item.expires.split('-').reverse().join('/')]]
    : [['Công ty', state.byId.get(item.companyId)?.name], ['Mã cửa hàng', item.code], ['Địa chỉ', item.address]]

  return (
    <Drawer open title={editing ? title : item.name} onClose={close} footer={
      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={close}>Đóng</Button>
        {editing ? <Button form="platform-form" type="submit">Lưu thay đổi</Button>
          : <Button onClick={() => open(item, true)}>Chỉnh sửa</Button>}
      </div>
    }>
      {!editing ? (
        <div className="space-y-5">
          <dl className="space-y-4 rounded-lg bg-slate-50 p-4 text-sm">
            {[...details, ['Trạng thái', state.status(item)]].map(([key, value]) => (
              <div key={key}><dt className="text-xs text-slate-500">{key}</dt><dd className="break-words font-medium">{value}</dd></div>
            ))}
          </dl>
          {company && <Button variant="outline" onClick={() => navigate('stores', item.id)}>Cửa hàng trực thuộc ({linked.length})</Button>}
        </div>
      ) : (
        <form id="platform-form" onSubmit={submit} className="space-y-4">
          <Field label={company ? 'Tên công ty' : 'Tên cửa hàng'} required>
            <input className={inputClass()} name="name" required defaultValue={item.name} />
          </Field>
          {item.kind === 'company' ? <>
            <Field label="Email quản trị" required>
              <input className={inputClass()} type="email" name="email" required defaultValue={item.email} />
            </Field>
            <Field label="Gói dịch vụ" required>
              <select className={inputClass()} name="plan" defaultValue={item.plan}>
                {['Dùng thử', 'Cơ bản', 'Nâng cao', 'Doanh nghiệp'].map(plan => <option key={plan}>{plan}</option>)}
              </select>
            </Field>
            <Field label="Ngày hết hạn" required>
              <input className={inputClass()} type="date" name="expires" required defaultValue={item.expires} />
            </Field>
          </> : <>
            <Field label="Công ty" required>
              <select className={inputClass()} name="companyId" required disabled={!!item.id} defaultValue={item.companyId}>
                <option value="">Chọn công ty</option>
                {companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </Field>
            <Field label="Mã cửa hàng" required>
              <input className={inputClass()} name="code" required defaultValue={item.code} />
            </Field>
            <Field label="Địa chỉ" required>
              <input className={inputClass()} name="address" required defaultValue={item.address} />
            </Field>
          </>}
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="active" defaultChecked={item.active} className="size-4 accent-primary-600" />
            Cho phép hoạt động
          </label>
          {company && <p className="text-xs text-slate-500">Khi công ty bị khóa hoặc hết hạn, tất cả cửa hàng trực thuộc sẽ ngừng hoạt động.</p>}
          {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        </form>
      )}
    </Drawer>
  )
}
