import { PlanFeature } from '@/components/common/PlanFeature'
import { RefreshButton } from '@/components/common/RefreshButton'
import { CalendarDays, Download, FileText, Store, Tag } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { DatePicker } from '@/components/ui/DatePicker'
import { FilterDropdown } from '@/components/ui/Dropdown'
import { ranges, type RevenueToolbarState } from '@/modules/statistics/hooks/useRevenuePage'
import { quarters } from '@/modules/statistics/utils/revenue'
import { calendarDate, channels } from '@/modules/statistics/utils/report'

const options = (entries: Record<string, string>) => Object.entries(entries).map(([value, label]) => ({ value, label }))

export function RevenueToolbar({ admin, filters }: { admin: boolean; filters: RevenueToolbarState }) {
  const {
    range,
    period,
    anchor,
    start,
    today,
    from,
    to,
    selected,
    stores,
    store,
    channel,
    selectRange,
    selectStart,
    selectEnd,
    setAnchor,
    selectStore,
    selectChannel,
    loading,
    ready,
    reload,
    exportReport,
  } = filters
  return (
    <div role="group" aria-label="Bộ lọc và thao tác báo cáo" className="flex flex-wrap items-center gap-2 print:hidden">
      <FilterDropdown icon={CalendarDays} title="Kỳ thống kê" label={ranges[range]} value={range} options={options(ranges)} onChange={selectRange} />
      <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
        <span>Từ</span>
        <DatePicker className="h-11" value={start} today={today} clearable={false} onChange={selectStart} />
        <span>Đến</span>
        <DatePicker className="h-11" value={calendarDate(to)} today={today} minDate={start} clearable={false} onChange={selectEnd} />
      </div>
      {period === 'quarter' && (
        <FilterDropdown
          icon={CalendarDays}
          title="Chọn quý"
          label={selected.label}
          value={from.slice(5, 7)}
          options={quarters.map((q, i) => ({ value: String(3 * i + 1).padStart(2, '0'), label: 'Quý ' + q }))}
          onChange={(m) => setAnchor(anchor.slice(0, 4) + '-' + m + '-01')}
        />
      )}
      {period === 'month' && (
        <FilterDropdown
          icon={CalendarDays}
          title="Chọn tháng"
          label={selected.label}
          value={from.slice(5, 7)}
          menuClassName="max-h-64 overflow-y-auto"
          options={Array.from({ length: 12 }, (_, i) => ({ value: String(i + 1).padStart(2, '0'), label: 'Tháng ' + (i + 1) }))}
          onChange={(m) => setAnchor(anchor.slice(0, 4) + '-' + m + '-01')}
        />
      )}
      {period !== 'day' && (
        <FilterDropdown
          icon={CalendarDays}
          title="Chọn năm"
          label={anchor.slice(0, 4)}
          value={anchor.slice(0, 4)}
          menuClassName="max-h-64 overflow-y-auto"
          options={Array.from({ length: today.getFullYear() + 51 - 1900 }, (_, i) => String(today.getFullYear() + 50 - i)).map((y) => ({ value: y, label: y }))}
          onChange={(y) => setAnchor(y + '-' + anchor.slice(5, 7) + '-01')}
        />
      )}
      {admin ? (
        <FilterDropdown
          icon={Store}
          title="Chi nhánh"
          label={'Chi nhánh: ' + (stores.find((s) => s.id === store)?.name ?? 'Tất cả')}
          value={store}
          menuClassName="max-h-64 overflow-y-auto"
          options={[{ value: '', label: 'Tất cả' }, ...stores.map((s) => ({ value: s.id, label: s.name }))]}
          onChange={selectStore}
        />
      ) : (
        <span className="inline-flex h-11 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-sm">
          <Store className="size-4" />
          {stores[0]?.name ?? 'Cửa hàng của bạn'}
        </span>
      )}
      <FilterDropdown
        icon={Tag}
        title="Kênh bán"
        label={'Kênh bán: ' + (channels[channel] ?? 'Tất cả')}
        value={channel}
        options={options({ '': 'Tất cả', ...channels })}
        onChange={selectChannel}
      />
      <div className="ml-auto flex max-w-full flex-wrap items-center justify-end gap-2">
        <RefreshButton onRefresh={reload} loading={loading} showLabel className="h-11" />
        <PlanFeature name="export">
          <Button className="h-11" variant="outline" disabled={!ready} onClick={exportReport} leftIcon={<Download className="size-4" />}>
            Xuất Excel
          </Button>
        </PlanFeature>
        <Button className="h-11" disabled={!ready} onClick={() => window.print()} leftIcon={<FileText className="size-4" />}>
          Tạo báo cáo
        </Button>
      </div>
    </div>
  )
}
