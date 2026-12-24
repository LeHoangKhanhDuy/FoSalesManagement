import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { useQuery } from '@/hooks/useQuery'
import { removeAccents } from '@/lib/format'
import { errorMessage } from '@/lib/http'
import { productsService } from '@/modules/products/services/products.service'
import {
  supplierCatalog,
  type SuppliedProduct,
  type SupplyTerms,
} from '@/modules/suppliers/services/supplierCatalog.service'

export function useSupplierCatalog(id: string, onChange: () => void) {
  const [adding, setAdding] = useState(false)
  const [editing, setEditing] = useState<SuppliedProduct>()
  const [removing, setRemoving] = useState<SuppliedProduct>()
  const [saving, setSaving] = useState(false)
  const [selected, select] = useState(new Set<string>())
  const [keyword, search] = useState('')
  const [category, filter] = useState('')
  const links = useQuery(supplierCatalog.list, id)
  const all = useQuery(() => productsService.listAll(), null, { enabled: adding })
  const available = useMemo(() => {
    const linked = new Set(links.data?.map((p) => p.id))
    return all.data?.filter((p) => p.status !== 'inactive' && !linked.has(p.id)) ?? []
  }, [links.data, all.data])
  const products = adding ? available : (links.data ?? [])
  const term = removeAccents(keyword.trim())
  const rows = products.filter(
    (p) =>
      (!category || category === p.categoryId) && removeAccents([p.name, p.sku, p.barcode].join(' ')).includes(term),
  )

  const toggle = (ids: string[]) => {
    const next = new Set(selected)
    const remove = ids.every((key) => next.has(key))
    ids.forEach((key) => (remove ? next.delete(key) : next.add(key)))
    select(next)
  }

  const mode = (add: boolean) => {
    setAdding(add)
    select(new Set())
    search('')
    filter('')
  }

  const save = async (action: () => Promise<unknown>) => {
    if (saving) return
    setSaving(true)
    try {
      await action()
      if (adding) mode(false)
      setEditing(undefined)
      setRemoving(undefined)
      toast.success('Đã cập nhật sản phẩm cung cấp')
      await links.reload()
      onChange()
    } catch (e) {
      toast.error(errorMessage(e))
    } finally {
      setSaving(false)
    }
  }

  const add = () =>
    save(() =>
      supplierCatalog.add(
        id,
        available
          .filter((p) => selected.has(p.id))
          .map((p) => ({
            productId: p.id,
            unitCost: p.costPrice ?? 0,
            packSize: 1,
            minOrderQty: 1,
            isPreferred: false,
            isActive: true,
          })),
      ),
    )

  return {
    adding,
    mode,
    editing,
    setEditing,
    removing,
    setRemoving,
    selected,
    toggle,
    saving,
    keyword,
    search,
    category,
    filter,
    rows,
    add,
    loading: links.loading || (adding && all.loading),
    error: links.error || (adding && all.error),
    retry: () => (adding ? all.reload() : links.reload()),
    update: (terms: SupplyTerms) => editing && save(() => supplierCatalog.update(id, editing.id, terms)),
    remove: () => removing && save(() => supplierCatalog.remove(id, removing.id)),
  }
}
