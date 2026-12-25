import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ScanBarcode } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { useBarcodeScanner } from '@/hooks/useBarcodeScanner'
import { useQuery } from '@/hooks/useQuery'
import { errorMessage, HttpError } from '@/lib/http'
import { PATHS } from '@/routes/paths'
import { ReceivingScreen } from '../components/ReceivingScreen'
import { createReceivingDraft } from '../utils/receiving.utils'
import { purchasingService } from '../services/purchasing.service'
import type { PurchaseOrder } from '../types/purchasing.types'

function DeliveryNoteScan({ onFound }: { onFound: (order: PurchaseOrder) => void }) {
  const input = useRef<HTMLInputElement>(null)
  const request = useRef<AbortController | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => () => request.current?.abort(), [])

  async function scan(raw: string) {
    const code = raw.trim()
    if (!code || request.current) return
    if (input.current) input.current.value = code
    const controller = new AbortController()
    request.current = controller
    setError('')
    setBusy(true)
    let matched = false
    try {
      const order = await purchasingService.scanDeliveryNote(code, controller.signal)
      if (controller.signal.aborted) return
      matched = true
      if (order.draftReceipt) {
        onFound(order)
      } else {
        const draft = createReceivingDraft(order)
        draft.receiptKey = crypto.randomUUID()
        const saved = await purchasingService.saveReceivingDraft(order.id, draft, 0)
        if (!controller.signal.aborted) onFound({ ...order, ...saved.order, draftReceipt: draft, draftVersion: saved.version })
      }
    } catch (e) {
      if (controller.signal.aborted) return
      const status = e instanceof HttpError ? e.status : undefined
      if (!matched && status === 404) setError('Không tìm thấy đơn đang chờ nhận cho mã này')
      else if (!matched && status === 409) setError('Mã quét khớp nhiều đơn. Vui lòng kiểm tra lại')
      else setError(errorMessage(e))
      input.current?.focus()
      input.current?.select()
    } finally {
      request.current = null
      if (!controller.signal.aborted) setBusy(false)
    }
  }

  useBarcodeScanner(scan, { manualInput: input })

  return (
    <form onSubmit={(event) => {
      event.preventDefault()
      void scan(input.current?.value ?? '')
    }} className="mx-auto w-full max-w-lg space-y-2 rounded-lg bg-white p-5" aria-busy={busy}>
      <label htmlFor="delivery-note-code" className="text-sm font-semibold">Quét mã đơn đặt hàng hoặc phiếu giao</label>
      <Input id="delivery-note-code" ref={input} autoFocus autoComplete="off" readOnly={busy}
        leftIcon={<ScanBarcode />} placeholder="Quét mã đơn đặt hàng hoặc phiếu giao" aria-describedby={error ? 'scan-error' : undefined} />
      {error && <p id="scan-error" role="alert" className="text-sm text-rose-600">{error}</p>}
    </form>
  )
}

function ReceivingOrder({ id, scanned, onClose }: { id: string; scanned?: PurchaseOrder; onClose: () => void }) {
  const detail = useQuery(purchasingService.detail, id, { enabled: !scanned })
  const [updated, setUpdated] = useState<PurchaseOrder>()
  const order = updated ?? scanned ?? detail.data
  if (order && !updated && (!order.draftReceipt || order.status !== 'receiving')) {
    return <div className="space-y-3"><p>Đơn chưa có phiên nhận hàng đang mở.</p><Button onClick={onClose}>Quét mã đơn đặt hàng hoặc phiếu giao</Button></div>
  }
  if (order) return <ReceivingScreen order={order} onUpdate={setUpdated} onClose={onClose} />
  if (detail.error) return <div role="alert">{detail.error} <Button onClick={detail.reload}>Thử lại</Button> <Button variant="outline" onClick={onClose}>Quét phiếu khác</Button></div>
  return <p role="status">Đang tải đơn nhận hàng…</p>
}

export default function ReceivingPage() {
  const navigate = useNavigate()
  const { id } = useParams()
  const [scanned, setScanned] = useState<PurchaseOrder>()
  useEffect(() => {
    if (!id) setScanned(undefined)
  }, [id])
  if (id) return <ReceivingOrder key={id} id={id} scanned={scanned?.id === id ? scanned : undefined} onClose={() => navigate(PATHS.receiving, { replace: true })} />
  return <DeliveryNoteScan onFound={(order) => {
    setScanned(order)
    navigate(`${PATHS.receiving}/${encodeURIComponent(order.id)}`, { replace: true })
  }} />
}
