import { authStore } from '@/modules/auth/utils/auth.utils'
import { useState, type FormEvent } from 'react'
import { useOutletContext } from 'react-router-dom'
import { toast } from 'sonner'
import { useQuery } from '@/hooks/useQuery'
import { errorMessage } from '@/lib/http'
import type { StoreContext } from '@/modules/stores/hooks/useStoreSettings'
import { administration, type StoreSummary, type StaffChanges, type StaffMember } from '@/modules/stores/services/storeAdministration.service'

export type Editor = { kind: 'store'; store?: StoreSummary; manager?: StaffMember } | { kind: 'staff'; storeId: string; member?: StaffMember }
const textValue = (data: FormData, key: string) => String(data.get(key) ?? '').trim()

export function useStoreAdministration(admin: boolean, home: string, storeId?: string) {
  const context = useOutletContext<StoreContext>()
  const stores = useQuery(administration.list, null)
  const [editor, setEditor] = useState<Editor | null>(null)
  const [saving, setSaving] = useState(false)
  const store = stores.data?.find(item => item.id === storeId)
  const staff = useQuery(administration.staff, store?.id ?? '', { enabled: !!store })

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!editor || saving) return
    const data = new FormData(event.currentTarget)
    setSaving(true)
    try {
      if (editor.kind === 'store') {
        const fields = { code: textValue(data, 'code'), name: textValue(data, 'name'), address: textValue(data, 'address') }
        const { manager } = editor
        const newPassword = String(data.get('newPassword') ?? '')
        const name = textValue(data, 'managerName')
        const phone = textValue(data, 'phone')
        const changed = manager && (name !== manager.name || phone !== manager.phone || newPassword)
        const updated = editor.store
          ? await administration.editStore(editor.store.id, {
              ...fields,
              manager: changed ? { id: manager.id, name, phone, newPassword: newPassword || undefined } : undefined,
            })
          : await administration.createStore({
              ...fields, username: textValue(data, 'username'), phone: textValue(data, 'phone'),
              password: String(data.get('password') ?? ''),
            })
        if (!home) {
          const session = authStore.get()
          if (session) authStore.set({ ...session, user: { ...session.user, storeId: updated.id } })
        }
        await Promise.all([stores.reload(), changed && staff.reload()])
        if (updated.id === home) context.reload()
      } else if (!editor.member) {
        const storeId = editor.storeId
        const created = await administration.createStaff(storeId, {
          name: textValue(data, 'name'),
          phone: textValue(data, 'phone'),
          role: 'cashier',
          password: String(data.get('password') ?? ''),
        })
        setEditor(null)
        toast.success(`Đã tạo tài khoản ${created.username}`)
        await staff.reload()
        return
      } else {
        const original = editor.member
        const changes: StaffChanges = {}
        const name = textValue(data, 'name')
        const phone = textValue(data, 'phone')
        if (name !== original.name) changes.name = name
        if (phone !== original.phone) changes.phone = phone
        if (admin) {
          const password = String(data.get('newPassword') ?? '')
          if (password) changes.newPassword = password
          const storeId = textValue(data, 'storeId')
          if (original.role === 'cashier' && storeId !== original.storeId) changes.storeId = storeId
        }
        if (Object.keys(changes).length) await administration.updateStaff(original, changes)
        await staff.reload()
      }
      setEditor(null)
      toast.success('Đã lưu thông tin')
    } catch (e) {
      toast.error(errorMessage(e, 'Không lưu được thông tin'))
    } finally {
      setSaving(false)
    }
  }

  const reload = async () => (await Promise.all([stores.reload(), store ? staff.reload() : true])).every(Boolean)
  return { stores, staff, store, editor, setEditor, saving, save, reload }
}
