import { Clock, ListFilter, Plus, Search, X } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Pagination } from '@/components/ui/Pagination'
import { FilterDropdown } from '@/components/ui/Dropdown'
import { DatePicker } from '@/components/ui/DatePicker'
import { CancelPurchaseOrderModal } from '@/modules/purchasing/components/CancelPurchaseOrderModal'
import { PurchaseOrderDetailDrawer } from '@/modules/purchasing/components/PurchaseOrderDetailDrawer'
import { PurchaseOrderFormDrawer } from '@/modules/purchasing/components/PurchaseOrderFormDrawer'
import { PurchaseOrderTable } from '@/modules/purchasing/components/PurchaseOrderTable'
import { OrderProductPicker } from '@/modules/purchasing/components/OrderProductPicker'
import { LowStockOrders } from '@/modules/purchasing/components/LowStockOrders'
import type { usePurchaseOrders } from '@/modules/purchasing/hooks/usePurchaseOrders'
import { PO_PAGE_SIZE, PO_STATUS_TABS } from '@/modules/purchasing/utils/purchasing.utils'

export function PurchaseOrdersPanel({ po }: { po: ReturnType<typeof usePurchaseOrders> }) {
  return (
    <>
      <div className="flex flex-wrap items-center gap-2.5 p-4">
        <Input
          value={po.keyword}
          onChange={(e) => po.setKeyword(e.target.value)}
          placeholder="Tìm mã đơn, nhà cung cấp, sản phẩm..."
          leftIcon={<Search />}
          wrapperClassName="min-w-[260px] flex-1"
          rightSlot={
            po.keyword && (
              <button onClick={() => po.setKeyword('')} className="cursor-pointer text-slate-400 hover:text-slate-600" aria-label="Xóa tìm kiếm">
                <X className="size-4" />
              </button>
            )
          }
        />
        <FilterDropdown
          icon={ListFilter}
          title="Trạng thái đơn"
          label={PO_STATUS_TABS.find((option) => option.value === po.tab)?.label ?? 'Trạng thái đơn'}
          value={po.tab}
          options={PO_STATUS_TABS.filter((option) => !po.receivingOnly || ['all', 'open', 'partial', 'completed'].includes(option.value)).map((option) => ({ ...option, count: po.counts[option.value] }))}
          onChange={po.setTab}
          active={po.tab !== 'all'}
        />
        <DatePicker placeholder="Từ ngày" value={po.from} onChange={po.setFrom} maxDate={po.to} className="h-11 min-w-32" />
        <DatePicker placeholder="Đến ngày" value={po.to} onChange={po.setTo} minDate={po.from} className="h-11 min-w-32" />
        <FilterDropdown
          icon={Clock}
          title="Hạn giao"
          label={po.overdue ? 'Quá hạn' : 'Hạn giao'}
          value={po.overdue ? 'overdue' : 'all'}
          options={[
            { value: 'all', label: 'Tất cả' },
            { value: 'overdue', label: 'Quá hạn', count: po.receivingOnly ? undefined : po.summary?.overdue },
          ]}
          onChange={(value) => po.setOverdue(value === 'overdue')}
          active={po.overdue}
        />
        {!po.receivingOnly && <>
        <Button className="h-11 rounded-lg" leftIcon={<Plus className="size-4" />} onClick={() => po.openCreate()}>
          Đặt hàng
        </Button>
        </>}
      </div>

      {po.error && <p role="alert" className="px-4 text-rose-600">{po.error}</p>}
      <PurchaseOrderTable orders={po.paged} loading={po.loading} onView={po.openDetail} onEdit={po.openEdit} onPlace={po.placeOrder} onReceive={po.startReceiving} onCancel={po.requestCancel} />
      {!po.loading && po.total > 0 && (
        <Pagination page={po.page} pageSize={PO_PAGE_SIZE} total={po.total} onPageChange={po.setPage} unit="đơn" className="border-t border-slate-100 px-4 py-3" />
      )}

      {po.picking && <OrderProductPicker onClose={po.closePicker} onContinue={po.reviewOrders} />}
      {!!po.groups.length && <LowStockOrders groups={po.groups} onClose={po.closeGroups} onSaved={po.savedGroup} onEdit={po.editGroup} />}
      <PurchaseOrderFormDrawer state={po.form} suppliers={po.suppliers} saving={po.saving} onClose={po.closeForm} onSubmit={po.submitForm} />
      <PurchaseOrderDetailDrawer onBindDeliveryNote={po.bindDeliveryNote} order={po.detail} onClose={po.closeDetail} onEdit={po.openEdit} onPlace={po.placeOrder} onReceive={po.startReceiving} onCancel={po.requestCancel} />
      <CancelPurchaseOrderModal key={po.cancelTarget?.id} order={po.cancelTarget} onClose={po.closeCancel} onConfirm={po.confirmCancel} />
    </>
  )
}
