import { Layers, Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { FilterDropdown } from '@/components/ui/Dropdown'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { formatCurrency } from '@/lib/format'
import type { Category, Product } from '@/modules/sales/types/sales.types'
import type { SuppliedProduct } from '@/modules/suppliers/services/supplierCatalog.service'
import { SupplyTermsForm } from '@/modules/suppliers/components/SupplyTermsForm'
import { useSupplierCatalog } from '@/modules/suppliers/hooks/useSupplierCatalog'

const linked = (item: Product): item is SuppliedProduct => 'unitCost' in item

interface Props {
  id: string
  categories: Category[]
  onChange: () => void
}

export function SupplierCatalog({ id, categories, onChange }: Props) {
  const c = useSupplierCatalog(id, onChange)
  const ids = c.rows.map((p) => p.id)
  const options = [
    { value: '', label: 'Tất cả danh mục' },
    ...categories.map(({ id, name }) => ({ value: id, label: name })),
  ]
  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-slate-900">
          {c.adding ? 'Chọn sản phẩm' : 'Sản phẩm cung cấp'} ({ids.length})
        </h3>
        {c.adding ? (
          <div className="flex gap-2">
            <Button size="sm" variant="outline" disabled={c.saving} onClick={() => c.mode(false)}>
              Hủy
            </Button>
            <Button size="sm" loading={c.saving} disabled={!c.selected.size || c.selected.size > 500} onClick={c.add}>
              Liên kết ({c.selected.size})
            </Button>
          </div>
        ) : (
          <Button
            size="sm"
            disabled={c.loading || !!c.error}
            leftIcon={<Plus className="size-4" />}
            onClick={() => c.mode(true)}
          >
            Thêm sản phẩm
          </Button>
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        <Input
          wrapperClassName="min-w-36 flex-1"
          leftIcon={<Search />}
          placeholder="Tên, mã vạch..."
          value={c.keyword}
          onChange={(e) => c.search(e.target.value)}
        />
        <FilterDropdown
          icon={Layers}
          label={options.find((o) => o.value === c.category)?.label ?? 'Danh mục'}
          title="Danh mục"
          value={c.category}
          options={options}
          onChange={c.filter}
        />
      </div>
      {c.adding && (
        <p className="text-xs text-slate-500">
          Giá nhập ban đầu lấy từ giá vốn, mặc định 0đ nếu chưa có. Quy cách và số lượng tối thiểu là 1. Chọn tối đa 500
          sản phẩm mỗi lần.
        </p>
      )}
      {c.loading ? (
        <p className="text-sm text-slate-500">Đang tải sản phẩm…</p>
      ) : c.error ? (
        <div className="text-sm text-rose-600">
          {c.error}{' '}
          <Button size="sm" variant="outline" onClick={c.retry}>
            Thử lại
          </Button>
        </div>
      ) : !ids.length ? (
        <p className="py-5 text-center text-sm text-slate-500">Không có sản phẩm phù hợp</p>
      ) : (
        <div className="max-h-96 divide-y divide-slate-100 overflow-y-auto rounded-lg border border-slate-100 text-sm">
          {!c.adding && (
            <div className="sticky top-0 grid grid-cols-[1fr_88px_105px_72px] gap-2 bg-slate-50 p-3 text-[11px] font-semibold uppercase text-slate-500">
              <span>Sản phẩm</span>
              <span className="text-right">Giá nhập</span>
              <span>Quy cách</span>
              <span>Thao tác</span>
            </div>
          )}
          {c.adding && (
            <label className="flex cursor-pointer gap-2 bg-slate-50 p-3">
              <input type="checkbox" checked={ids.every((key) => c.selected.has(key))} onChange={() => c.toggle(ids)} />{' '}
              Chọn tất cả kết quả ({ids.length})
            </label>
          )}
          {c.rows.map((p) => (
            <div key={p.id} className="flex items-center gap-2 p-3">
              <label className="flex min-w-0 flex-1 items-center gap-2">
                {c.adding && <input type="checkbox" checked={c.selected.has(p.id)} onChange={() => c.toggle([p.id])} />}
                <span className="min-w-0">
                  <span className="block truncate font-semibold text-slate-900">{p.name}</span>
                  <span className="text-xs text-slate-500">{p.barcode || 'Chưa có mã vạch'}</span>
                </span>
              </label>
              <span className="text-right font-semibold">{formatCurrency(linked(p) ? p.unitCost : p.costPrice ?? 0)}/{p.unit}</span>
              {linked(p) && (
                <>
                  <span className="w-[105px] text-xs text-slate-500">
                    {p.packSize > 1 ? p.packSize + ' ' + p.unit + '/thùng' : 'Đơn vị lẻ'} | Tối thiểu {p.minOrderQty} {p.unit}
                    <span className="block text-primary-600">
                      {!p.isActive ? 'Ngừng cung cấp' : p.isPreferred ? 'Ưu tiên' : ''}
                    </span>
                  </span>
                  <Button size="icon-sm" variant="ghost" aria-label="Sửa điều kiện" onClick={() => c.setEditing(p)}>
                    <Pencil className="size-4" />
                  </Button>
                  <Button size="icon-sm" variant="ghost" aria-label="Gỡ liên kết" onClick={() => c.setRemoving(p)}>
                    <Trash2 className="size-4 text-rose-500" />
                  </Button>
                </>
              )}
            </div>
          ))}
        </div>
      )}
      {c.editing && (
        <SupplyTermsForm item={c.editing} saving={c.saving} onSave={c.update} onClose={() => c.setEditing(undefined)} />
      )}
      <Modal
        open={!!c.removing}
        title="Gỡ liên kết sản phẩm"
        onClose={() => c.setRemoving(undefined)}
        footer={
          <Button variant="danger" loading={c.saving} onClick={c.remove}>
            Gỡ liên kết
          </Button>
        }
      >
        Gỡ {c.removing?.name} khỏi danh sách cung cấp? Các đơn đã gửi vẫn giữ nguyên.
      </Modal>
    </section>
  )
}
