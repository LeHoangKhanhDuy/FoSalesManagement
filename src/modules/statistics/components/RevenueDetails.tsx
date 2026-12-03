import { ProductCode } from '@/components/common/ProductCode'
import { Pagination } from '@/components/ui/Pagination'
import { ProductThumb } from '@/modules/sales/components/ProductThumb'
import { RevenueChart } from '@/modules/statistics/components/RevenueChart'
import { RevenuePanel } from '@/modules/statistics/components/RevenuePanel'
import type { RevenueReport } from '@/modules/statistics/services/statistics.service'
import { dateLabel, money, type aggregate } from '@/modules/statistics/utils/report'

interface RevenueDetailsProps {
  products: RevenueReport['products']
  daily: ReturnType<typeof aggregate>
  hours: ReturnType<typeof aggregate>
  currentPage: number
  setPage: (page: number) => void
}

const empty = <p className="grid min-h-28 place-items-center text-sm text-slate-400">Chưa có giao dịch trong kỳ</p>

export function RevenueDetails({ products, daily, hours, currentPage, setPage }: RevenueDetailsProps) {
  return (
    <>
      <div className="grid gap-3 lg:grid-cols-2">
        <RevenuePanel title="Top sản phẩm mang lại doanh thu">
          {products.length ? (
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs text-slate-500">
                <tr>
                  <th>#</th>
                  <th>Sản phẩm</th>
                  <th className="text-right">Doanh thu</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p, i) => (
                  <tr key={p.id} className="border-b border-slate-100">
                    <td>{i + 1}</td>
                    <td className="flex items-center gap-2 py-1">
                      <ProductThumb categoryId="" size="sm" image={p.image ?? undefined} alt={p.name} className="size-8" />
                      <div>
                        {p.name}
                        <ProductCode barcode={p.barcode ?? undefined} />
                      </div>
                    </td>
                    <td className="text-right font-semibold">{money(p.revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            empty
          )}
        </RevenuePanel>
        <RevenuePanel title="Khung giờ bán tốt">
          <RevenueChart points={hours} bars />
        </RevenuePanel>
      </div>
      <RevenuePanel title="Chi tiết doanh thu theo ngày">
        {daily.length ? (
          <>
            <div className="overflow-x-auto">
              <table className="w-full whitespace-nowrap text-right text-sm">
                <thead className="bg-slate-50 text-xs text-slate-500">
                  <tr>
                    {['Ngày', 'Đơn hàng', 'Doanh thu', 'Giảm giá khi bán', 'Lợi nhuận gộp'].map((s, i) => (
                      <th key={s} className={'px-3 py-2 ' + (!i ? 'text-left' : '')}>
                        {s}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {daily.map((r, i) => (
                    <tr key={r.label} className={'border-b border-slate-100 ' + (Math.floor(i / 5) !== currentPage - 1 ? 'hidden print:table-row' : '')}>
                      <td className="px-3 py-2 text-left">{dateLabel(r.label)}</td>
                      {[r.orders.toLocaleString('vi-VN'), money(r.revenue), money(r.discount), money(r.profit)].map((v, j) => (
                        <td key={j} className="px-3">
                          {v}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination page={currentPage} total={daily.length} pageSize={5} onPageChange={setPage} unit="ngày" className="pt-3 print:hidden" />
          </>
        ) : (
          empty
        )}
      </RevenuePanel>
    </>
  )
}
