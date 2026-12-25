import { code128Bars } from '@/lib/code128'
import type { GoodsReceipt, PurchaseOrder } from '@/modules/purchasing/types/purchasing.types'
import { printUnits, type PrintLine } from '@/modules/purchasing/components/print/receiptLines'

function Barcode({ value, header = false }: { value: string; header?: boolean }) {
  if (!value || !/^[ -~]+$/.test(value)) return <span>{value || '—'}</span>
  const { bars, width } = code128Bars(value)
  return (
    <div className={header ? 'w-[65mm] shrink-0 text-center text-[10pt] font-bold' : 'text-center text-[8pt]'}>
      <svg
        className={header ? 'mb-[1mm] block h-[12mm] w-full' : 'mb-[1mm] block h-[9mm] w-full'}
        viewBox={`-12 0 ${width + 24} 36`}
        preserveAspectRatio="none"
        aria-label={value}
      >
        {bars.map(({ x, w }) => (
          <rect key={x} x={x} width={w} height="36" fill="black" />
        ))}
      </svg>
      {value}
    </div>
  )
}

const money = new Intl.NumberFormat('vi-VN').format

export function PurchaseSlip({
  order,
  receipt,
  lines,
}: {
  order: PurchaseOrder
  receipt?: GoodsReceipt
  lines: PrintLine[]
}) {
  const store = order.store
  const date = new Date(receipt?.receivedAt ?? order.createdAt).toLocaleDateString('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
  })
  const total = lines.reduce((sum, line) => sum + printUnits(line).amount, 0)
  return (
    <article className="goods-receipt-print box-decoration-clone p-[14mm] [font-family:Arial,sans-serif] text-[10pt] leading-[1.4] text-[#17212e] wrap-anywhere [print-color-adjust:exact] [&_strong]:my-[1mm] [&_strong]:block">
      <header className="flex justify-between gap-[6mm]">
        <div>
          <strong className="text-[15pt]">{store.company?.name || store.name}</strong>
          <div>
            {store.code} | {store.name}
          </div>
        </div>
        <Barcode header value={order.code} />
      </header>
      <h1 className="mt-[9mm] mb-[2mm] text-center text-[21pt] font-bold leading-tight">PHIẾU NHẬP KHO</h1>
      <div className="text-center">
        {receipt ? receipt.code + ' | Ngày nhập ' : 'Ngày đặt hàng '}
        {date}
      </div>
      <div className="my-[8mm] grid grid-cols-2 gap-[3mm] [&>section]:border-[0.25mm] [&>section]:border-[#97a5b3] [&>section]:p-[3mm] [&_strong]:text-[11pt]">
        <section>
          Nhà cung cấp<strong>{order.supplierName}</strong>
          {order.supplierAddress || 'Chưa có địa chỉ'}
        </section>
        <section>
          Bên nhận hàng<strong>{store.name}</strong>
          {store.address || 'Chưa có địa chỉ'}
        </section>
      </div>
      <div className="mb-[3mm] flex justify-between gap-[6mm]">
        <b>{receipt ? 'HÀNG ĐÃ NHẬP KHO' : 'HÀNG GIAO'}</b>
        <span>Đơn vị tiền tệ: VND</span>
      </div>
      <table className="w-full border-collapse text-center text-[9pt] [&_tr]:break-inside-avoid [&_:is(th,td)]:border-[0.25mm] [&_:is(th,td)]:border-[#97a5b3] [&_:is(th,td)]:px-[1mm] [&_:is(th,td)]:py-[3mm] [&_th]:bg-[#eff3f5] [&_th]:text-[8.5pt] [&_th]:whitespace-nowrap">
        <thead>
          <tr>
            {[
              'STT',
              'Tên hàng',
              'Mã vạch',
              'ĐVT',
              'SL đặt',
              'SL giao',
              ...(receipt ? ['SL nhập'] : []),
              'Đơn giá',
              'Thành tiền',
            ].map((label) => (
              <th key={label}>{label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {lines.map((line, index) => {
            const u = printUnits(line)
            return (
              <tr key={index}>
                <td>{index + 1}</td>
                <td className="min-w-[26mm] text-left">
                  <b>{line.name}</b>
                  {line.packSize > 1 && (
                    <div>
                      1 thùng = {line.packSize} {line.unit}
                    </div>
                  )}
                </td>
                <td className="w-[42mm] p-0! py-[2mm]!">
                  <Barcode value={line.barcode} />
                </td>
                <td className="whitespace-nowrap">{u.unit}</td>
                <td>{u.ordered}</td>
                <td>
                  <b>{u.delivered}</b>
                </td>
                {receipt && <td>{u.accepted}</td>}
                <td className="text-right whitespace-nowrap">{money(u.cost)}</td>
                <td className="text-right whitespace-nowrap">{money(u.amount)}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
      <section className="break-inside-avoid [&>p]:my-[2mm]">
        {!!receipt?.discount && (
          <div>
            Giá trị hàng {money(total)} | Chiết khấu {money(receipt.discount)}
          </div>
        )}
        <div className="mb-[5mm] flex justify-between gap-[6mm] border-[0.25mm] border-[#97a5b3] bg-[#eff3f5] p-[3mm]">
          <b>{receipt ? 'Tổng giá trị nhập kho' : 'Giá trị giao trước chiết khấu'}</b>
          <b>{money(receipt?.value ?? total)} VND</b>
        </div>
        <p>
          Số phiếu giao:{' '}
          {receipt?.supplierDocNo ||
            order.draftReceipt?.checkIn.supplierDocNo ||
            order.supplierDocNo ||
            '........................................'}
        </p>
        {(receipt?.note || order.note) && <p>Ghi chú: {receipt?.note || order.note}</p>}
        <div className="mt-[14mm] grid grid-cols-3 pb-[26mm] text-center text-[9pt] [&_strong]:text-[11pt]">
          {['Người giao hàng', 'Người nhận hàng', 'Thủ kho'].map((role) => (
            <div key={role}>
              <strong>{role}</strong>(Ký, ghi rõ họ tên)
            </div>
          ))}
        </div>
      </section>
    </article>
  )
}
