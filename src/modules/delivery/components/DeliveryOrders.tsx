import { ListFilter, Search, Truck, X } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { FilterDropdown } from '@/components/ui/Dropdown'
import { EmptyState } from '@/components/ui/EmptyState'
import { Input } from '@/components/ui/Input'
import { Pagination } from '@/components/ui/Pagination'
import { formatCurrency, formatDateTime } from '@/lib/format'
import { DeliveryDetailDrawer } from '@/modules/delivery/components/DeliveryDetailDrawer'
import type { DeliveryPageState } from '@/modules/delivery/hooks/useDeliveryPage'
import { CHANNELS, STATUS, type Status } from '@/modules/delivery/types/delivery.types'

const COLUMNS = ['Mã đơn', 'Người nhận', 'Kênh', 'Tài xế', 'Phí giao', 'Tổng tiền', 'Trạng thái']
interface Props {
  page: DeliveryPageState
}
export function DeliveryOrders({ page }: Props) {
  const { keyword, setKeyword, status, setStatus, setPage, list, select } = page
  const counts = list.data?.counts ?? {}
  const options = [
    { value: '', label: 'Tất cả', count: Object.values(counts).reduce((a, b) => a + b, 0) },
    ...(Object.keys(STATUS) as Status[]).map((value) => ({ value, label: STATUS[value].label, count: counts[value] ?? 0 })),
  ]
  return (
    <Card>
      <div className="flex flex-wrap gap-3 p-4">
        <Input
          wrapperClassName="min-w-60 flex-1"
          placeholder="Tìm mã đơn, người nhận, số điện thoại, địa chỉ, tài xế..."
          leftIcon={<Search />}
          value={keyword}
          onChange={(e) => {
            setKeyword(e.target.value)
            setPage(1)
          }}
          rightSlot={
            keyword && (
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Xóa tìm kiếm"
                onClick={() => {
                  setKeyword('')
                  setPage(1)
                }}
              >
                <X className="size-4" />
              </Button>
            )
          }
        />
        <FilterDropdown
          label={status ? STATUS[status as Status].label : 'Trạng thái'}
          title="Trạng thái"
          icon={ListFilter}
          options={options}
          value={status}
          active={!!status}
          onChange={(value) => {
            setStatus(value)
            setPage(1)
          }}
        />
        {(keyword || status) && (
          <Button
            variant="ghost"
            onClick={() => {
              setKeyword('')
              setStatus('')
              setPage(1)
            }}
          >
            Đặt lại
          </Button>
        )}
      </div>
      {list.loading ? (
        <div role="status" className="h-64 animate-pulse bg-slate-50" />
      ) : list.error ? (
        <EmptyState icon={<Truck />} title={list.error} action={<Button onClick={list.reload}>Thử lại</Button>} />
      ) : list.data?.items.length ? (
        <>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1040px] text-left text-sm">
              <thead className="bg-slate-50 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                <tr>
                  {COLUMNS.map((col) => (
                    <th className="px-4 py-3 nth-[5]:text-right nth-[6]:text-right" key={col}>
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {list.data.items.map((row) => (
                  <tr key={row.id} className="cursor-pointer hover:bg-slate-50/80" onClick={() => select(row)}>
                    <td className="px-4 py-3">
                      <button className="cursor-pointer font-semibold">{row.order?.code ?? 'Chưa tạo hóa đơn'}</button>
                      <p className="text-xs text-slate-500">{formatDateTime(new Date(row.createdAt))}</p>
                    </td>
                    <td className="px-4 font-semibold">
                      {row.payload.name || '—'}
                      <p className="text-xs font-normal text-slate-500">{row.payload.phone}</p>
                    </td>
                    <td className="px-4">{CHANNELS[row.payload.channel]}</td>
                    <td className="px-4">{row.driver?.name ?? '—'}</td>
                    <td className="px-4 text-right">{row.fee === null ? '—' : formatCurrency(row.fee)}</td>
                    <td className="px-4 text-right font-bold">{row.order ? formatCurrency(row.order.total) : '—'}</td>
                    <td className="px-4">
                      <Badge dot tone={STATUS[row.status].tone}>
                        {STATUS[row.status].label}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={page.page} pageSize={10} total={list.data.total} onPageChange={setPage} unit="đơn" className="border-t border-slate-100 px-4 py-3" />
        </>
      ) : (
        <EmptyState icon={<Truck />} title={keyword || status ? 'Không tìm thấy đơn phù hợp' : 'Chưa có đơn giao hàng'} />
      )}
      <DeliveryDetailDrawer page={page} />
    </Card>
  )
}
