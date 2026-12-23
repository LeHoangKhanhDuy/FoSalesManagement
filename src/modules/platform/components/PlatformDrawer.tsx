import { useState, type FormEvent } from 'react'
import { Drawer } from '@/components/ui/Drawer'
import { Button } from '@/components/ui/Button'
import { ChoiceField } from '@/components/ui/ChoiceField'
import { displayDate } from '@/modules/platform/utils/planDates'
import { SubscriptionFields } from '@/modules/platform/components/SubscriptionFields'
import { PhoneField } from '@/components/ui/PhoneField'
import { DisabledField, Field, inputClass } from '@/components/ui/FormField'
import { CompanyLogo, CompanyLogoField } from '@/modules/platform/components/CompanyLogo'
import type { PlatformState } from '@/modules/platform/hooks/usePlatformPage'
import type { Entity } from '@/modules/platform/types/platform.types'


export function PlatformDrawer({ state, item }: { state: PlatformState; item: Entity }) {
  const [logo, setLogo] = useState<File | null>()
  const [error, setError] = useState('')
  const { companies, stores, editing, close, open, save, navigate } = state
  const [companyId, setCompanyId] = useState(item.kind === 'branch' ? item.companyId : '')

  const needsAdmin = item.kind === 'company' && !item.adminUserId
  const company = item.kind === 'company'
  const title = (item.id ? 'Chỉnh sửa ' : 'Thêm ') + (company ? 'công ty' : 'cửa hàng')
  const linked = stores.filter(s => s.companyId === item.id)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const get = (key: string) => String(form.get(key) ?? '').trim()
    const name = get('name')
    const active = form.has('active')
    if (!name || (!company && (!get('code') || !get('address')))) {
      return setError('Vui lòng nhập đầy đủ thông tin bắt buộc.')
    }
    if (item.kind === 'company') {
      if (!item.id && !get('plan')) return setError('Vui lòng chọn gói dịch vụ.')
      if (!get('expires') || (!get('startDate') && (!item.id || item.startDate || get('expires') !== item.expires))) {
        return setError('Vui lòng chọn ngày bắt đầu và ngày kết thúc.')
      }
    }
    if (!company && !companyId) return setError('Vui lòng chọn công ty.')
    if (needsAdmin && !get('username')) return setError('Vui lòng nhập tên đăng nhập.')
    const newPassword = String(form.get('newPassword') ?? '')
    if (newPassword && !newPassword.trim()) return setError('Mật khẩu mới không được chỉ chứa khoảng trắng.')
    const phone = get('phone')
    const phoneChanged = item.kind === 'company' && phone !== item.adminUser?.phone
    const admin = needsAdmin ? {
      username: get('username'), phone, password: String(form.get('password') ?? ''),
    } : phoneChanged || newPassword ? {
      ...(phoneChanged && { phone }),
      ...(newPassword && { newPassword }),
    } : undefined
    const result = await save(item.kind === 'company'
      ? { ...item, name, active, email: get('email'), plan: item.plan || get('plan'), startDate: get('startDate') || null, expires: get('expires') }
      : { ...item, name, active, companyId, code: get('code'), address: get('address') }, admin, logo)
    setError(result ?? '')
  }

  const details = item.kind === 'company'
    ? [['Email quản trị', item.email], ['Gói dịch vụ', item.plan], ['Ngày bắt đầu', displayDate(item.startDate)], ['Ngày kết thúc', displayDate(item.expires)]]
    : [['Công ty', state.byId.get(item.companyId)?.name], ['Mã cửa hàng', item.code], ['Địa chỉ', item.address]]

  return (
    <Drawer open={state.drawerOpen} onExited={state.onExited} title={editing ? title : item.name} onClose={close} footer={
      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={close}>Đóng</Button>
        {editing ? <Button loading={state.saving} form="platform-form" type="submit">Lưu thay đổi</Button>
          : <Button onClick={() => open(item, true)}>Chỉnh sửa</Button>}
      </div>
    }>
      {!editing ? (
        <div className="space-y-5">
          {item.kind === 'company' && <CompanyLogo company={item} size="large" />}
          <dl className="space-y-4 rounded-lg bg-slate-50 p-4 text-sm">
            {[...details, ['Trạng thái', state.status(item)]].map(([key, value]) => (
              <div key={key}><dt className="text-xs text-slate-500">{key}</dt><dd className="break-words font-medium">{value}</dd></div>
            ))}
          </dl>
          {company && <Button variant="outline" onClick={() => navigate('stores', item.id)}>Cửa hàng trực thuộc ({linked.length})</Button>}
        </div>
      ) : (
        <form id="platform-form" onSubmit={submit} className="space-y-4">
          {item.kind === 'branch' && (
            <ChoiceField
              label="Công ty"
              name="companyId"
              placeholder="Chọn công ty"
              initial={item.companyId}
              disabled={!!item.id}
              onChange={setCompanyId}
              options={companies.map(({ id, name }) => ({ value: id, label: name }))}
            />
          )}
          {item.kind === 'company' && (
            <CompanyLogoField company={item} file={logo} onChange={setLogo} disabled={state.saving} />
          )}
          {item.kind === 'company' ? <>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Tên công ty" required>
                <input className={inputClass()} name="name" required defaultValue={item.name} />
              </Field>
              <Field label="Email quản trị" required>
                <input className={inputClass()} type="email" name="email" required defaultValue={item.email} />
              </Field>
            </div>
            <SubscriptionFields plans={state.plans} company={item.id ? item : undefined} editing={!!item.id} />
          </> : <>
            <Field label="Tên cửa hàng" required>
              <input className={inputClass()} name="name" required defaultValue={item.name} />
            </Field>
            <Field label="Mã cửa hàng" required>
              <input className={inputClass()} name="code" required defaultValue={item.code} />
            </Field>
            <Field label="Địa chỉ" required>
              <input className={inputClass()} name="address" required defaultValue={item.address} />
            </Field>
          </>}
          {item.kind === 'company' && item.adminUserId && (
            <fieldset className="space-y-3 border-t border-slate-100 pt-3">
              <legend className="font-semibold">Quản trị viên công ty</legend>
              <DisabledField label="Tên đăng nhập" value={item.adminUser?.username} />
              <PhoneField defaultValue={item.adminUser?.phone} />
              <Field label="Mật khẩu mới">
                <input name="newPassword" type="password" autoComplete="new-password" maxLength={128}
                  placeholder="Để trống để giữ mật khẩu hiện tại" className={inputClass()} />
              </Field>
              <p className="text-xs text-slate-500">Khi đổi mật khẩu, quản trị viên sẽ đăng xuất khỏi tất cả thiết bị.</p>
            </fieldset>
          )}
          {needsAdmin && <fieldset className="space-y-3 border-t border-slate-100 pt-3">
            <legend className="font-semibold">Quản trị viên công ty</legend>
            <Field label="Tên đăng nhập" required>
              <input name="username" autoComplete="off" required maxLength={64} className={inputClass()} />
            </Field>
            <PhoneField />
            <Field label="Mật khẩu" required>
              <input name="password" type="password" autoComplete="new-password" required maxLength={128} className={inputClass()} />
            </Field>
          </fieldset>}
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
