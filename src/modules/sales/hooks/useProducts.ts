import { useCallback, useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { useDebounce } from '@/hooks/useDebounce'
import { removeAccents } from '@/lib/format'
import { watchCatalog } from '@/modules/sales/services/catalog-stream'
import { salesService } from '@/modules/sales/services/sales.service'
import type { Category, CategoryId, Product } from '@/modules/sales/types/sales.types'

export type ProductSort = 'default' | 'price-asc' | 'price-desc' | 'name' | 'best-seller'

export function useProducts() {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [keyword, setKeyword] = useState('')
  const [categoryId, setCategoryId] = useState<CategoryId>('all')
  const [sort, setSort] = useState<ProductSort>('default')
  const debouncedKeyword = useDebounce(keyword, 200)

  useEffect(() => {
    let disposed = false
    let revision = 0
    let timer: number
    let loaded = false

    function schedule(delay = 120) {
      const current = ++revision
      window.clearTimeout(timer)
      timer = window.setTimeout(async () => {
        try {
          const [items, groups] = await Promise.all([salesService.getProducts(), salesService.getCategories()])
          if (disposed || current !== revision) return
          loaded = true
          setProducts(items)
          setCategories(groups)
          setCategoryId((id) => groups.some((group) => group.id === id) ? id : 'all')
        } catch {
          if (disposed || current !== revision) return
          if (!loaded) toast.error('Không tải được danh sách sản phẩm', { id: 'catalog-load' })
          setLoading(false)
          schedule(10000)
        } finally {
          if (!disposed && current === revision) setLoading(false)
        }
      }, delay)
    }

    // The ready event also covers missed changes after a reconnect.
    schedule(1000)
    const stop = watchCatalog(() => schedule())
    return () => {
      disposed = true
      window.clearTimeout(timer)
      stop()
    }
  }, [])

  const countByCategory = useMemo(() => {
    const map: Partial<Record<CategoryId, number>> = { all: products.length }
    products.forEach((p) => (map[p.categoryId] = (map[p.categoryId] ?? 0) + 1))
    return map
  }, [products])

  const filtered = useMemo(() => {
    const k = removeAccents(debouncedKeyword.trim())
    const list = products.filter((p) => {
      if (categoryId !== 'all' && p.categoryId !== categoryId) return false
      if (!k) return true
      return removeAccents(p.name).includes(k) || p.sku.toLowerCase().includes(k) || p.barcode.includes(k)
    })
    switch (sort) {
      case 'price-asc':
        return list.sort((a, b) => a.price - b.price)
      case 'price-desc':
        return list.sort((a, b) => b.price - a.price)
      case 'name':
        return list.sort((a, b) => a.name.localeCompare(b.name, 'vi'))
      case 'best-seller':
        return list.sort((a, b) => Number(!!b.isBestSeller) - Number(!!a.isBestSeller))
      default:
        return list
    }
  }, [products, debouncedKeyword, categoryId, sort])

  const findByCode = useCallback(
    (code: string) => {
      const c = code.trim().toLowerCase()
      return products.find((p) => p.barcode === c || p.sku.toLowerCase() === c)
    },
    [products],
  )

  const decreaseStock = useCallback((items: { productId: string; quantity: number }[]) => {
    setProducts((prev) =>
      prev.map((p) => {
        const sold = items.find((i) => i.productId === p.id)
        return sold ? { ...p, stock: Math.max(0, p.stock - sold.quantity) } : p
      }),
    )
  }, [])

  return {
    products,
    filtered,
    categories,
    countByCategory,
    loading,
    keyword,
    setKeyword,
    categoryId,
    setCategoryId,
    sort,
    setSort,
    findByCode,
    decreaseStock,
  }
}
