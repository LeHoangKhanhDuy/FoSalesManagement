import { CircleCheck } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { FullscreenButton } from '@/components/common/FullscreenButton'
import { useQuery } from '@/hooks/useQuery'
import { formatCurrency } from '@/lib/format'
import { imageSrc } from '@/lib/image'
import { useCustomerDisplay } from '@/modules/sales/hooks/useCustomerDisplay'
import { paymentService } from '@/modules/stores/services/payment.service'

export default function CustomerDisplayPage() {
  const screen = useCustomerDisplay()
  const { data } = useQuery(paymentService.get, null)
  const config = data?.paymentSettings

  return (
    <main className="relative isolate flex h-dvh flex-col items-center justify-center gap-[2vmin] overflow-hidden bg-linear-to-br from-primary-600 to-primary-800 p-3 text-center text-white">
      {config?.background && <img src={imageSrc(config.background)} alt="" className="absolute inset-0 -z-10 size-full object-cover brightness-50" />}
      {screen.kind === 'idle' && <div className="absolute top-3 right-3"><FullscreenButton /></div>}
      <h1 className="max-w-full truncate text-[5vmin] font-bold">{data?.name}</h1>
      {screen.kind === 'qr' ? (
        <>
          <strong className="text-[8vmin]">{formatCurrency(screen.amount)}</strong>
          <QRCodeSVG value={screen.payload} marginSize={4} size={480} className="size-[60vmin] rounded-xl bg-white" />
          <p className="text-[4vmin]">Quét VietQR để thanh toán</p>
        </>
      ) : screen.kind === 'paid' ? (
        <>
          <CircleCheck className="size-[18vmin] animate-scale-in" />
          <p className="text-[6vmin] font-bold">Thanh toán thành công</p>
          <p>Cảm ơn quý khách!</p>
        </>
      ) : <p className="text-[4vmin]">{config?.greeting || 'Xin chào quý khách!'}</p>}
    </main>
  )
}
