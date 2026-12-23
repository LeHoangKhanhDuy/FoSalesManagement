import { StoreField } from '@/modules/stores/components/StoreField'
import type { FormEventHandler } from 'react'
import { Button } from '@/components/ui/Button'
import { ChoiceField } from '@/components/ui/ChoiceField'
import { PhoneField } from '@/components/ui/PhoneField'
import { Field, inputClass } from '@/components/ui/FormField'
import { Modal } from '@/components/ui/Modal'
import type { Editor } from '@/modules/stores/hooks/useStoreAdministration'
import { roleNames, type StoreSummary } from '@/modules/stores/services/storeAdministration.service'

interface Props {
  editor: Editor
  stores: StoreSummary[]
  selected: string
  admin: boolean
  saving: boolean
  onClose: () => void
  onSubmit: FormEventHandler<HTMLFormElement>
}

export function StoreAdministrationForm({ editor, stores, selected, admin, saving, onClose, onSubmit }: Props) {
  const staff = editor.kind === 'staff'
  const member = staff ? editor.member : undefined
  const store = editor.kind === 'store' ? editor.store : undefined
  const title = staff ? (member ? 'Chỉnh sửa nhân sự' : 'Thêm nhân viên') : (store ? 'Sửa cửa hàng' : 'Thêm cửa hàng')

  return (
    <Modal open title={title} onClose={onClose} footer={<>
      <Button variant="outline" disabled={saving} onClick={onClose}>Hủy</Button>
      <Button type="submit" form="store-admin-form" loading={saving}>Lưu</Button>
    </>}>
      <form id="store-admin-form" onSubmit={onSubmit} className="grid gap-4">
        {staff ? <>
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
          {admin && <div className="grid gap-4 sm:grid-cols-2">
            <ChoiceField label="Cửa hàng" name="storeId" initial={member?.storeId ?? selected}
              options={stores.map(item => ({ value: item.id, label: `${item.code} | ${item.name}` }))} />
            <ChoiceField label="Vai trò" name="role" initial={member?.role ?? 'cashier'}
              options={Object.entries(roleNames).map(([value, label]) => ({ value, label }))} />
          </div>}
        </> : <>
          <div className="grid gap-4 sm:grid-cols-2">
            <StoreField name="name" defaultValue={store?.name} />
            <StoreField name="code" defaultValue={store?.code} />
          </div>
          <StoreField name="address" defaultValue={store?.address} />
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
