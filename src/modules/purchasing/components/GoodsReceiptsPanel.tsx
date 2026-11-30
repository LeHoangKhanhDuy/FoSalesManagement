import { useState } from 'react'
import { Check, ChevronDown, FileText, Search, Truck } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { DatePicker } from '@/components/ui/DatePicker'
import { Dropdown, DropdownItem, DropdownLabel } from '@/components/ui/Dropdown'
import { Input } from '@/components/ui/Input'
import { EmptyState } from '@/components/ui/EmptyState'
import type { ReceiptRow } from '../services/goodsReceipts.service'
import { Pagination } from '@/components/ui/Pagination'
import { formatCurrency, formatDateTime, removeAccents } from '@/lib/format'
import type { useGoodsReceipts } from '../hooks/useGoodsReceipts'
import { GoodsReceiptDetails } from './GoodsReceiptDetails'

interface Props {
  receipts: ReturnType<typeof useGoodsReceipts>
  suppliers: { id: string; name: string }[]
}

function SupplierMenu({ suppliers, value, onChange }: Pick<Props, 'suppliers'> & {
  value?: string
  onChange: (id?: string) => void
}) {
  const [search, setSearch] = useState('')
  const keyword = removeAccents(search.trim())
  const matches = suppliers.filter((supplier) => removeAccents(supplier.name).includes(keyword))

  return (
    <>
      <DropdownLabel>Nhà cung cấp</DropdownLabel>
      <label className="mx-2 mb-2 flex h-8 items-center gap-2 rounded-md border border-slate-200 px-2 focus-within:border-primary-500">
        <Search className="size-3.5 text-slate-400" />
        <input data-menu-search type="search" aria-label="Tìm nhà cung cấp" placeholder="Tìm nhà cung cấp..."
          className="min-w-0 flex-1 text-sm outline-none" value={search} onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Home' || e.key === 'End') e.stopPropagation() }} />
      </label>
      <div className="max-h-[min(16rem,45vh)] overflow-y-auto">
        <DropdownItem label="Tất cả" active={!value} onClick={() => onChange()} />
        {matches.map((supplier) => (
          <DropdownItem key={supplier.id} label={supplier.name} active={supplier.id === value}
            shortcut={supplier.id === value && <Check className="size-4" />} onClick={() => onChange(supplier.id)} />
        ))}
        {!matches.length && <p role="status" className="px-3 py-2 text-xs text-slate-500">Không tìm thấy nhà cung cấp.</p>}
      </div>
    </>
  )
}

export function GoodsReceiptsPanel({ receipts, suppliers }: Props) {
  const [selected, setSelected] = useState<ReceiptRow>()
  const { data, filters, updateFilters, loading, error } = receipts
  return (
    <>
      <div className="flex flex-wrap items-center gap-2.5 p-4">
        <Input wrapperClassName="min-w-48 flex-1" placeholder="Tìm phiếu nhập..." leftIcon={<Search />}
          value={filters.keyword} onChange={(event) => updateFilters({ keyword: event.target.value })} />
        <Dropdown align="start" width={320} trigger={
          <button type="button" className={`flex h-11 max-w-full cursor-pointer items-center gap-2 rounded-lg border px-3 text-sm font-medium hover:border-slate-300 data-[state=open]:border-primary-500 ${filters.supplierId ? 'border-primary-300 text-primary-700' : 'border-slate-200 text-slate-600'}`}>
            <Truck className="size-4 shrink-0" />
            <span className="truncate">{suppliers.find((supplier) => supplier.id === filters.supplierId)?.name ?? 'Nhà cung cấp'}</span>
            <ChevronDown className="size-4 shrink-0 text-slate-400" />
          </button>
        }>
          <SupplierMenu suppliers={suppliers} value={filters.supplierId} onChange={(supplierId) => updateFilters({ supplierId })} />
        </Dropdown>
        <DatePicker placeholder="Từ ngày" value={filters.from} maxDate={filters.to} className="h-11 min-w-32" onChange={(from) => updateFilters({ from })} />
        <DatePicker placeholder="Đến ngày" value={filters.to} minDate={filters.from} className="h-11 min-w-32" onChange={(to) => updateFilters({ to })} />
      </div>
      {loading ? <p role="status">Đang tải phiếu nhập…</p> : error ? (
        <div role="alert">{error} <Button variant="outline" onClick={receipts.reload}>Thử lại</Button></div>
      ) : data && (
        <>
          <div className="overflow-x-auto">
            <table aria-label="Phiếu nhập kho" className="w-full min-w-[840px] text-left text-sm">
              <thead className="bg-slate-50 text-[11px] tracking-wider text-slate-500 uppercase">
                <tr>
                  {['Mã phiếu nhập', 'Mã đơn đặt', 'Nhà cung cấp', 'Ngày nhận', 'Người nhận', 'Giá trị nhập'].map((label) => (
                    <th key={label} scope="col" className="px-4 py-3 font-semibold whitespace-nowrap last:text-right">{label}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.items.map((row) => (
                  <tr key={row.id} onClick={() => setSelected(row)} className="group cursor-pointer text-slate-600 transition hover:bg-slate-50/80">
                    <td className="px-4 py-3">
                      <button type="button" aria-haspopup="dialog" className="cursor-pointer font-semibold text-slate-900 group-hover:text-primary-700">
                        {row.code}
                      </button>
                    </td>
                    <td className="px-4 py-3">{row.poCode}</td>
                    <td className="px-4 py-3 font-medium text-slate-800">{row.supplierName}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{formatDateTime(new Date(row.receivedAt))}</td>
                    <td className="px-4 py-3">{row.receivedBy}</td>
                    <td className="px-4 py-3 text-right font-bold whitespace-nowrap text-slate-900">{formatCurrency(row.value)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!data.items.length && <EmptyState icon={<FileText />} title="Không tìm thấy phiếu nhập" className="py-14" />}
          {data.total > 0 && <Pagination page={data.page} pageSize={data.pageSize} total={data.total} onPageChange={receipts.setPage} unit="phiếu" className="border-t border-slate-100 px-4 py-3" />}
        </>
      )}
      {selected && <GoodsReceiptDetails key={selected.id} row={selected} onClose={() => setSelected(undefined)} />}
    </>
  )
}
