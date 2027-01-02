import { usePlan } from '@/hooks/usePlan'
import { RefreshButton } from '@/components/common/RefreshButton'
import { Boxes, FileText, History, Truck, type LucideIcon } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { cn } from '@/lib/cn'
import { AdjustStockModal } from '@/modules/inventory/components/AdjustStockModal'
import { InventoryStats } from '@/modules/inventory/components/InventoryStats'
import { MovementHistory } from '@/modules/inventory/components/MovementHistory'
import { StockDetailDrawer } from '@/modules/inventory/components/StockDetailDrawer'
import { StockFilters } from '@/modules/inventory/components/StockFilters'
import { StockTable } from '@/modules/inventory/components/StockTable'
import { useInventoryPage, type InventoryTab } from '@/modules/inventory/hooks/useInventoryPage'
import { GoodsReceiptsPanel } from '@/modules/purchasing/components/GoodsReceiptsPanel'
import { PurchaseOrdersPanel } from '@/modules/purchasing/components/PurchaseOrdersPanel'

const TABS: { value: InventoryTab; label: string; icon: LucideIcon }[] = [
  { value: 'stock', label: 'Tồn kho hiện tại', icon: Boxes },
  { value: 'ordering', label: 'Đơn đặt hàng', icon: FileText },
  { value: 'purchasing', label: 'Nhập hàng', icon: Truck },
  { value: 'receipts', label: 'Phiếu nhập kho', icon: FileText },
  { value: 'history', label: 'Lịch sử xuất nhập', icon: History },
]

export default function InventoryPage() {
  const plan = usePlan()
  const {
    tab,
    setTab,
    stats,
    statsLoading,
    categories,
    stock,
    history,
    purchasing,
    receipts,
    detail,
    detailSeries,
    detailMovements,
    detailLoading,
    openDetail,
    closeDetail,
    adjust,
    saveMinStock,
    viewHistoryOf,
    reload,
    reloading,
  } = useInventoryPage()

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight text-slate-900 uppercase">Quản lý tồn kho</h1>
          <p className="text-sm text-slate-500">Theo dõi số lượng, cảnh báo sắp hết và lịch sử xuất nhập của từng sản phẩm</p>
        </div>
        <RefreshButton onRefresh={reload} loading={reloading} showLabel />
      </div>

      <InventoryStats
        stats={stats}
        loading={statsLoading}
        active={stock.filters.level}
        onSelect={(level) => {
          setTab('stock')
          stock.updateFilter('level', level)
        }}
      />

      <Card className="overflow-hidden">
        <div className="flex gap-1 overflow-x-auto whitespace-nowrap px-4">
          {TABS.filter(({ value }) => (value === 'ordering' ? plan.allows('purchasing') : value === 'purchasing' || value === 'receipts' ? plan.allows('receiving') : true)).map(
            ({ value, label, icon: Icon }) => {
              const active = tab === value
              return (
                <button
                  key={value}
                  onClick={() => setTab(value)}
                  className={cn(
                    'relative flex h-12 cursor-pointer items-center gap-2 px-3 text-sm font-semibold transition',
                    active ? 'text-primary-700' : 'text-slate-500 hover:text-slate-800',
                  )}
                >
                  <Icon className="size-4" /> {label}
                  {value === 'ordering' && (purchasing.summary?.open ?? 0) > 0 && (
                    <span className="rounded-full bg-amber-100 px-2 text-[11px] leading-5 text-amber-700">{purchasing.summary?.open ?? 0}</span>
                  )}
                  {active && <span className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-primary-600" />}
                </button>
              )
            },
          )}
        </div>

        {tab === 'stock' ? (
          <>
            <StockFilters
              filters={stock.filters}
              categories={categories}
              counts={stock.levelCounts}
              onChange={stock.updateFilter}
              onReset={stock.resetFilters}
              hasActiveFilters={stock.hasActiveFilters}
            />
            <StockTable
              items={stock.items}
              categories={categories}
              total={stock.total}
              page={stock.page}
              loading={stock.loading}
              refreshing={stock.refreshing}
              error={stock.error}
              onRetry={stock.reload}
              onPageChange={stock.setPage}
              onView={openDetail}
              onAdjust={adjust.open}
            />
          </>
        ) : tab === 'purchasing' || tab === 'ordering' ? (
          <PurchaseOrdersPanel po={purchasing} />
        ) : tab === 'receipts' ? (
          <GoodsReceiptsPanel receipts={receipts} suppliers={purchasing.suppliers} />
        ) : (
          <MovementHistory history={history} />
        )}
      </Card>

      <StockDetailDrawer
        item={detail}
        series={detailSeries}
        movements={detailMovements}
        loading={detailLoading}
        onClose={closeDetail}
        onAdjust={adjust.open}
        onSaveMinStock={saveMinStock}
        onViewHistory={viewHistoryOf}
      />
      <AdjustStockModal item={adjust.target} saving={adjust.saving} onClose={adjust.close} onSubmit={adjust.submit} />
    </div>
  )
}
