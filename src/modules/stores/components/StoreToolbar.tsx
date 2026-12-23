import { Pencil, Plus, Store } from 'lucide-react'
import { FilterDropdown } from '@/components/ui/Dropdown'
import { Button } from '@/components/ui/Button'
import { ALL_STORES, type StoreSummary } from '@/modules/stores/services/storeAdministration.service'
import type { Editor } from '@/modules/stores/hooks/useStoreAdministration'

interface Props {
  stores: StoreSummary[]
  allStores: boolean
  selected?: StoreSummary
  admin: boolean
  onSelect: (id: string) => void
  onEdit: (editor: Editor) => void
}

export function StoreToolbar({ stores, allStores, selected, admin, onSelect, onEdit }: Props) {
  const options = stores.map(store => ({ value: store.id, label: `${store.code} | ${store.name}` }))
  if (admin && stores.length) options.unshift({ value: ALL_STORES, label: 'Tất cả cửa hàng' })
  const value = allStores ? ALL_STORES : selected?.id ?? ''
  return (
    <div className="flex flex-wrap items-center gap-2.5 p-4">
      <FilterDropdown icon={Store} title="Cửa hàng" label={options.find(o => o.value === value)?.label ?? 'Chọn cửa hàng'}
        value={value} options={options} onChange={onSelect}
        optionsClassName="scrollbar-none grid max-h-[min(25rem,calc(100dvh-6rem))] auto-rows-[2.5rem] overflow-y-auto overscroll-contain" />
      {admin && <div className="flex flex-wrap gap-2 sm:ml-auto">
        <Button variant="outline" disabled={!selected} leftIcon={<Pencil className="size-4" />} onClick={() => onEdit({ kind: 'store', store: selected })}>Sửa cửa hàng</Button>
        <Button variant="outline" leftIcon={<Plus className="size-4" />} onClick={() => onEdit({ kind: 'store' })}>Thêm cửa hàng</Button>
      </div>}
    </div>
  )
}
