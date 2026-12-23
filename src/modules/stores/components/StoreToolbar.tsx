import { Store } from 'lucide-react'
import { FilterDropdown } from '@/components/ui/Dropdown'
import { ALL_STORES, type StoreSummary } from '@/modules/stores/services/storeAdministration.service'

interface Props {
  stores: StoreSummary[]
  allStores: boolean
  selected?: StoreSummary
  admin: boolean
  onSelect: (id: string) => void
}

export function StoreToolbar({ stores, allStores, selected, admin, onSelect }: Props) {
  const options = stores.map(store => ({ value: store.id, label: `${store.code} | ${store.name}` }))
  if (admin && stores.length) options.unshift({ value: ALL_STORES, label: 'Tất cả cửa hàng' })
  const value = allStores ? ALL_STORES : selected?.id ?? ''
  return (
    <div className="flex flex-wrap items-center gap-2.5 p-4">
      <FilterDropdown icon={Store} title="Cửa hàng" label={options.find(o => o.value === value)?.label ?? 'Chọn cửa hàng'}
        value={value} options={options} onChange={onSelect}
        optionsClassName="scrollbar-none grid max-h-[min(25rem,calc(100dvh-6rem))] auto-rows-[2.5rem] overflow-y-auto overscroll-contain" />

    </div>
  )
}
