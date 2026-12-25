import { useMemo, useRef, useState } from 'react'
import { ChevronDown, Plus, Search } from 'lucide-react'
import { ProductCode } from '@/components/common/ProductCode'
import { Input } from '@/components/ui/Input'
import { useClickOutside } from '@/hooks/useClickOutside'
import { cn } from '@/lib/cn'
import { formatCurrency, removeAccents } from '@/lib/format'
import type { QuoteItem } from '@/modules/orders/types/orders.types'
import { ProductThumb } from '@/modules/sales/components/ProductThumb'
import type { Product } from '@/modules/sales/types/sales.types'

interface Props {
  products: Product[]
  loading: boolean
  selected: QuoteItem[]
  onAdd: (id: string) => void
}

const BATCH_SIZE = 30

export function DeliveryProductPicker({ products, loading, selected, onAdd }: Props) {
  const container = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [limit, setLimit] = useState(BATCH_SIZE)
  useClickOutside(container, () => setOpen(false), open)

  const matches = useMemo(() => {
    const term = removeAccents(query.trim())
    return term ? products.filter((p) => p.barcode?.includes(term) || removeAccents(p.name).includes(term)) : products
  }, [products, query])

  function add(product: Product) {
    onAdd(product.id)
    setQuery('')
    setLimit(BATCH_SIZE)
    input.current?.focus()
    setOpen(false)
  }

  return (
    <div
      ref={container}
      className="relative"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          input.current?.focus()
          setOpen(false)
          setQuery('')
        }
      }}
    >
      <Input
        ref={input}
        leftIcon={<Search />}
        rightSlot={
          <button
            type="button"
            aria-label="Chọn sản phẩm"
            aria-expanded={open}
            className="cursor-pointer text-slate-400 hover:text-primary-600"
            onClick={() => {
              input.current?.focus()
              setOpen(!open)
            }}
          >
            <ChevronDown className={cn('size-4 transition-transform', open && 'rotate-180')} />
          </button>
        }
        placeholder="Chọn sản phẩm, tìm tên hoặc quét mã vạch"
        value={query}
        onFocus={() => setOpen(true)}
        onClick={() => setOpen(true)}
        onChange={(event) => {
          setQuery(event.target.value)
          setLimit(BATCH_SIZE)
          setOpen(true)
        }}
        onKeyDown={(event) => {
          if (event.key !== 'Enter' || !query.trim() || event.nativeEvent.isComposing) return
          event.preventDefault()
          const code = query.trim()
          const exact = matches.find((p) => p.barcode === code)
          if (exact) add(exact)
          else if (matches.length === 1 && !/^\d+$/.test(code)) add(matches[0])
          else event.currentTarget.select()
        }}
      />
      {open && (
        <div
          key={query}
          className="scrollbar-none absolute inset-x-0 top-12 z-20 max-h-80 animate-slide-up overflow-y-auto overscroll-contain rounded-lg border border-slate-100 bg-white p-1 shadow-xl shadow-slate-950/10"
          onScroll={({ currentTarget: list }) => {
            if (list.scrollHeight - list.scrollTop - list.clientHeight < 120 && limit < matches.length) setLimit((n) => n + BATCH_SIZE)
          }}
        >
          {matches.slice(0, limit).map((p) => {
            const count = selected.find((item) => item.productId === p.id)?.quantity
            return (
              <button
                type="button"
                key={p.id}
                onClick={() => add(p)}
                className="flex w-full cursor-pointer items-center gap-3 rounded-lg p-2 text-left hover:bg-slate-50 focus-visible:bg-primary-50"
              >
                <ProductThumb categoryId={p.categoryId} image={p.image} fit={p.imageFit} alt={p.name} size="sm" className="size-9" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-slate-800">{p.name}</span>
                  <ProductCode barcode={p.barcode} extra={`Tồn ${p.stock} ${p.unit}`} />
                </span>
                <span className="text-right text-sm font-semibold">
                  {formatCurrency(p.price)}
                  <span className="flex items-center justify-end gap-1 text-xs text-primary-600">
                    <Plus className="size-3.5" /> {count ? `Thêm (đã chọn ${count})` : 'Thêm'}
                  </span>
                </span>
              </button>
            )
          })}
          {!matches.length && <p className="p-3 text-sm text-slate-500">{loading ? 'Đang tải…' : query.trim() ? 'Không tìm thấy sản phẩm' : 'Chưa có sản phẩm đang bán'}</p>}
        </div>
      )}
    </div>
  )
}
