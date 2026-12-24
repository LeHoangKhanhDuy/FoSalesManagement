import { useState } from 'react'
import { Search } from 'lucide-react'
import { toast } from 'sonner'
import { errorMessage } from '@/lib/http'
import { Button } from '@/components/ui/Button'
import { Drawer } from '@/components/ui/Drawer'
import { Input } from '@/components/ui/Input'
import { Pagination } from '@/components/ui/Pagination'
import { useDebounce } from '@/hooks/useDebounce'
import { useQuery } from '@/hooks/useQuery'
import { formatCurrency } from '@/lib/format'
import { purchasingService, type OrderProduct, type Suggestion } from '@/modules/purchasing/services/purchasing.service'

interface Props {
  onClose: () => void
  onContinue: (groups: Suggestion[][]) => void
}

const limit = 15
const maxLines = 200

export function OrderProductPicker({ onClose, onContinue }: Props) {
  const [keyword, setKeyword] = useState('')
  const [all, setAll] = useState(false)
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState(new Map<string, Suggestion>())
  const [review, setReview] = useState(false)
  const [selecting, setSelecting] = useState(false)
  const term = useDebounce(keyword.trim(), 250)
  const filterKey = JSON.stringify([all, term])
  const [bulk, setBulk] = useState<{ key: string; ids: string[] }>()
  const query = useQuery(purchasingService.orderProducts, { page, limit, keyword: term, scope: all ? 'all' : 'low' })
  const groups = new Map<string, Suggestion[]>()
  for (const item of selected.values()) {
    const group = groups.get(item.supplierId) ?? []
    group.push(item)
    groups.set(item.supplierId, group)
  }
  const toggle = (item: OrderProduct) => {
    if (!item.supplierId) return
    const next = new Map(selected)
    if (next.has(item.productId)) next.delete(item.productId)
    else next.set(item.productId, item)
    setSelected(next)
    if (!next.size) setReview(false)
  }
  const rows = review ? [...selected.values()] : (query.data?.items ?? [])
  const ids = bulk?.key === filterKey ? bulk.ids : []
  const canClear = review || (ids.length > 0 && ids.every((id) => selected.has(id)))
  const clearSelection = () => {
    const next = new Map(selected)
    if (review) next.clear()
    else ids.forEach((id) => next.delete(id))
    setSelected(next)
    setBulk(undefined)
    setReview(false)
  }
  const selectAll = async () => {
    setSelecting(true)
    const matched: string[] = []
    const next = new Map(selected)
    const counts = new Map([...groups].map(([id, items]) => [id, items.length]))
    let skipped = 0
    try {
      const batchSize = 100
      const filters = { keyword: term, scope: all ? 'all' : 'low', limit: batchSize }
      const first =
        query.data && query.data.total <= limit && page === 1
          ? query.data
          : await purchasingService.orderProducts({ ...filters, page: 1 })
      for (let index = 1; index <= Math.ceil(first.total / batchSize); index++) {
        const batch = index === 1 ? first : await purchasingService.orderProducts({ ...filters, page: index })
        for (const item of batch.items) {
          if (!item.supplierId) continue
          if (next.has(item.productId)) {
            matched.push(item.productId)
            continue
          }
          const count = counts.get(item.supplierId) ?? 0
          if (count >= maxLines) {
            skipped++
            continue
          }
          counts.set(item.supplierId, count + 1)
          next.set(item.productId, item)
          matched.push(item.productId)
        }
      }
      setSelected(next)
      setBulk({ key: filterKey, ids: matched })
      if (skipped) toast.warning(`Bỏ qua ${skipped} sản phẩm do giới hạn ${maxLines} dòng mỗi nhà cung cấp.`)
      else if (next.size === selected.size) toast.info('Không còn sản phẩm phù hợp để chọn thêm.')
    } catch (error) {
      toast.error(errorMessage(error))
    } finally {
      setSelecting(false)
    }
  }
  return (
    <Drawer
      open
      onClose={onClose}
      className="max-w-[780px]"
      title="Tạo đơn đặt hàng"
      description="Chọn sản phẩm để tự gán nhà cung cấp ưu tiên hoặc nơi có giá nhập thấp nhất."
      footer={
        <div className="flex w-full flex-wrap items-center justify-between gap-2">
          <Button variant="outline" disabled={selecting || !selected.size} onClick={() => setReview(!review)}>
            {review ? 'Chọn thêm' : 'Đã chọn (' + selected.size + ')'}
          </Button>
          <Button disabled={selecting || !selected.size} onClick={() => onContinue([...groups.values()])}>
            {groups.size > 1 ? 'Xem ' + groups.size + ' đơn theo nhà cung cấp' : 'Tiếp tục'}
          </Button>
        </div>
      }
    >
      <fieldset disabled={selecting} className="min-w-0 space-y-3">
        {!review && (
          <div className="space-y-3">
            <div className="flex gap-2">
              {['Sắp hết hàng', 'Tất cả sản phẩm'].map((label, index) => (
                <Button
                  key={label}
                  size="sm"
                  variant={all === !!index ? undefined : 'outline'}
                  onClick={() => {
                    setAll(!!index)
                    setPage(1)
                  }}
                >
                  {label}
                </Button>
              ))}
            </div>
            <Input
              autoFocus
              leftIcon={<Search />}
              placeholder="Tìm tên, mã sản phẩm hoặc quét mã vạch..."
              maxLength={100}
              value={keyword}
              onChange={(e) => {
                setKeyword(e.target.value)
                setPage(1)
              }}
            />
          </div>
        )}
        {!review && (query.loading || term !== keyword.trim()) ? (
          <p className="text-sm text-slate-500">Đang tải sản phẩm…</p>
        ) : !review && query.error ? (
          <Button variant="outline" onClick={query.reload}>
            Thử lại
          </Button>
        ) : (
          <div>
            {!!rows.length && (
              <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 pb-2">
                <Button size="sm" variant="outline" loading={selecting} onClick={canClear ? clearSelection : selectAll}>
                  {canClear ? 'Bỏ chọn' : 'Chọn tất cả'}
                </Button>
                <span className="text-xs text-slate-500">
                  {review ? `${selected.size} sản phẩm` : 'Áp dụng cho mọi trang theo bộ lọc'}
                </span>
              </div>
            )}
            {!rows.length && (
              <p className="py-6 text-center text-sm text-slate-500">Không tìm thấy sản phẩm phù hợp.</p>
            )}
            <div className="divide-y divide-slate-100">
              {rows.map((item) => {
                const checked = selected.has(item.productId)
                const disabled =
                  !item.supplierId || (!checked && (groups.get(item.supplierId)?.length ?? 0) >= maxLines)
                return (
                  <label
                    key={item.productId}
                    className="flex cursor-pointer items-center gap-3 rounded-lg p-3 text-sm hover:bg-slate-50 has-checked:bg-primary-50 has-disabled:cursor-not-allowed"
                  >
                    <input
                      type="checkbox"
                      className="size-4 shrink-0 accent-primary-600"
                      checked={checked}
                      disabled={disabled}
                      onChange={() => toggle(item)}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold text-slate-900">{item.name}</span>
                      <span className="block text-xs text-slate-500">
                        {item.barcode || item.sku} | Tồn {item.stock} {item.unit} | Tối thiểu {item.minStock}
                      </span>
                      <span className="text-xs text-primary-700">
                        {item.supplierName || 'Chưa có nhà cung cấp phù hợp'}
                        {item.isPreferred && ' | Ưu tiên'}
                      </span>
                    </span>
                    {item.supplierId && (
                      <span className="text-right text-xs text-slate-500">
                        <span className="block text-sm font-semibold text-slate-900">
                          {formatCurrency(item.unitCost)}
                        </span>
                        {disabled ? `Tối đa ${maxLines} dòng/đơn` : 'Đặt ' + item.orderedQty + ' ' + item.unit}
                      </span>
                    )}
                  </label>
                )
              })}
            </div>
            {!review && (query.data?.total ?? 0) > limit && (
              <Pagination
                className="mt-3"
                page={page}
                pageSize={limit}
                total={query.data?.total ?? 0}
                onPageChange={setPage}
                unit="sản phẩm"
              />
            )}
          </div>
        )}
      </fieldset>
    </Drawer>
  )
}
