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
        <Field label={staff ? 'Họ tên' : 'Tên cửa hàng'} required>
          <input name="name" className={inputClass()} required minLength={2} maxLength={staff ? 100 : 150} defaultValue={member?.name ?? store?.name} />
        </Field>
        {staff ? <>
          <PhoneField defaultValue={member?.phone} />
          {!member && <Field label="Mật khẩu ban đầu" required>
            <input type="password" autoComplete="new-password" name="password" required minLength={8} maxLength={128} placeholder="Ít nhất 8 ký tự, gồm chữ và số" className={inputClass()} />
          </Field>}
          {admin && <div className="grid gap-4 sm:grid-cols-2">
            <ChoiceField label="Cửa hàng" name="storeId" initial={member?.storeId ?? selected}
              options={stores.map(item => ({ value: item.id, label: `${item.code} · ${item.name}` }))} />
            <ChoiceField label="Vai trò" name="role" initial={member?.role ?? 'cashier'}
              options={Object.entries(roleNames).map(([value, label]) => ({ value, label }))} />
          </div>}
        </> : <Field label="Mã cửa hàng" required>
          <input name="code" required maxLength={64} defaultValue={store?.code} className={inputClass()} />
        </Field>}
      </form>
    </Modal>
  )
}
