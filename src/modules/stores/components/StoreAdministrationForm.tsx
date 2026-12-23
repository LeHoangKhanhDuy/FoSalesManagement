import { StoreField } from '@/modules/stores/components/StoreField'
import type { FormEventHandler } from 'react'
import { Button } from '@/components/ui/Button'
import { ChoiceField } from '@/components/ui/ChoiceField'
import { PhoneField } from '@/components/ui/PhoneField'
import { DisabledField, Field, inputClass } from '@/components/ui/FormField'
import { Modal } from '@/components/ui/Modal'
import type { Editor } from '@/modules/stores/hooks/useStoreAdministration'
import type { StoreSummary } from '@/modules/stores/services/storeAdministration.service'

interface Props {
  editor: Editor
  stores: StoreSummary[]
  admin: boolean
  saving: boolean
  onClose: () => void
  onSubmit: FormEventHandler<HTMLFormElement>
}

export function StoreAdministrationForm({ editor, stores, admin, saving, onClose, onSubmit }: Props) {
  const staff = editor.kind === 'staff'
  const member = staff ? editor.member : undefined
  const manager = editor.kind === 'store' ? editor.manager : undefined
  const store = editor.kind === 'store' ? editor.store : undefined
  const branch = staff ? stores.find(item => item.id === editor.storeId) : undefined
  const title = staff ? (member?.role === 'manager' ? 'Sửa tài khoản quản lý' : member ? 'Sửa nhân viên' : 'Thêm nhân viên') : (store ? 'Sửa cửa hàng' : 'Thêm cửa hàng')

  return (
    <Modal open title={title} onClose={onClose} footer={<>
      <Button variant="outline" disabled={saving} onClick={onClose}>Hủy</Button>
      <Button type="submit" form="store-admin-form" loading={saving}>Lưu</Button>
    </>}>
      <form id="store-admin-form" onSubmit={onSubmit} className="grid gap-4">
        {staff ? <>
          {branch && <p className="text-sm font-semibold text-slate-700">{branch.code} | {branch.name}</p>}
          <Field label="Họ tên" required>
            <input name="name" className={inputClass()} required minLength={2} maxLength={100} defaultValue={member?.name} />
          </Field>
          <PhoneField defaultValue={member?.phone} />
          {!member && <Field label="Mật khẩu ban đầu" required>
            <input type="password" autoComplete="new-password" name="password" required minLength={8} maxLength={128} placeholder="Ít nhất 8 ký tự, gồm chữ và số" className={inputClass()} />
          </Field>}
          {admin && member && <Field label="Mật khẩu mới" hint="Để trống để giữ mật khẩu hiện tại">
            <input type="password" autoComplete="new-password" name="newPassword" maxLength={128} className={inputClass()} />
          </Field>}
          {admin && member?.role === 'cashier' && (
            <ChoiceField label="Cửa hàng" name="storeId" initial={member.storeId}
              options={stores.map(item => ({ value: item.id, label: item.code + ' | ' + item.name }))} />
          )}
        </> : <>
          <div className="grid gap-4 sm:grid-cols-2">
            <StoreField name="name" defaultValue={store?.name} />
            <StoreField name="code" defaultValue={store?.code} />
          </div>
          <StoreField name="address" defaultValue={store?.address} />
          {manager && (
            <fieldset className="grid gap-3 border-t border-slate-100 pt-3">
              <legend className="font-semibold">Quản lý cửa hàng</legend>
              <div className="grid gap-4 sm:grid-cols-2">
                <DisabledField label="Tên đăng nhập" value={manager.username} />
                <Field label="Họ tên" required>
                  <input name="managerName" required minLength={2} maxLength={150} defaultValue={manager.name} className={inputClass()} />
                </Field>
                <PhoneField defaultValue={manager.phone} />
                <Field label="Mật khẩu mới">
                  <input name="newPassword" type="password" autoComplete="new-password" placeholder="Để trống nếu không đổi" maxLength={128} className={inputClass()} />
                </Field>
              </div>
            </fieldset>
          )}
          {!store && <fieldset className="grid gap-3 border-t border-slate-100 pt-3">
            <legend className="font-semibold">Tài khoản quản lý cửa hàng</legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <StoreField name="username" />
              <StoreField name="password" />
            </div>
            <PhoneField />
          </fieldset>}
        </>}
      </form>
    </Modal>
  )
}
