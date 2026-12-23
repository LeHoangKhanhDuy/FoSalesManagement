import { authStore } from '@/modules/auth/utils/auth.utils'
import { useState, type FormEvent } from 'react'
import { useOutletContext } from 'react-router-dom'
import { toast } from 'sonner'
import { useQuery } from '@/hooks/useQuery'
import { errorMessage } from '@/lib/http'
import type { StoreContext } from '@/modules/stores/hooks/useStoreSettings'
import { ALL_STORES, administration, type StoreSummary, type StaffChanges, type StaffMember } from '@/modules/stores/services/storeAdministration.service'

export type Editor = { kind: 'store'; store?: StoreSummary } | { kind: 'staff'; member?: StaffMember }
const textValue = (data: FormData, key: string) => String(data.get(key) ?? '').trim()

export function useStoreAdministration(admin: boolean, home: string) {
  const context = useOutletContext<StoreContext>()
  const stores = useQuery(administration.list, null)
  const [selected, setSelected] = useState(home)
  const [editor, setEditor] = useState<Editor | null>(null)
  const [saving, setSaving] = useState(false)
  const staff = useQuery(administration.staff, selected, { enabled: !!selected })
  const allStores = admin && selected === ALL_STORES
  const store = stores.data?.find(item => item.id === selected)

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!editor || saving) return
    const data = new FormData(event.currentTarget)
    setSaving(true)
    try {
      if (editor.kind === 'store') {
        const fields = { code: textValue(data, 'code'), name: textValue(data, 'name'), address: textValue(data, 'address') }
        const updated = editor.store
          ? await administration.editStore(editor.store.id, fields)
          : await administration.createStore({
              ...fields, username: textValue(data, 'username'), phone: textValue(data, 'phone'),
              password: String(data.get('password') ?? ''),
            })
        if (!home) {
          const session = authStore.get()
          if (session) authStore.set({ ...session, user: { ...session.user, storeId: updated.id } })
        }
        await stores.reload()
        setSelected(updated.id)
        if (updated.id === home) context.reload()
      } else if (!editor.member) {
        const storeId = textValue(data, 'storeId')
        const created = await administration.createStaff(storeId, {
          name: textValue(data, 'name'),
          phone: textValue(data, 'phone'),
          role: textValue(data, 'role') as StaffMember['role'],
          password: String(data.get('password') ?? ''),
        })
        setEditor(null)
        toast.success(`Đã tạo tài khoản ${created.username}`)
        if (allStores || storeId === selected) await staff.reload()
        else setSelected(storeId)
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
          const role = textValue(data, 'role') as StaffMember['role']
          const storeId = textValue(data, 'storeId')
          if (role !== original.role) changes.role = role
          if (storeId !== original.storeId) changes.storeId = storeId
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

  const reload = async () => (await Promise.all([stores.reload(), selected ? staff.reload() : true])).every(Boolean)
  return { stores, staff, allStores, selected, setSelected, store, editor, setEditor, saving, save, reload }
}
