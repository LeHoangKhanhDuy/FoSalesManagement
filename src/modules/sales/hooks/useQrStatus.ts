import { useEffect, useRef, useState } from 'react'
import { errorMessage } from '@/lib/http'
import { getPaymentStatus } from '@/modules/sales/services/paymentQr.service'

export function useQrStatus(orderId: string, paymentId: string | undefined, onChange: (isActive: () => boolean) => Promise<void> | void) {
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [review, setReview] = useState(false)
  const callback = useRef(onChange)
  callback.current = onChange
  const check = useRef(() => {})

  useEffect(() => {
    if (!paymentId) return
    setReview(false)
    setMessage('')
    let active = true
    let running = false
    async function refresh(silent: boolean) {
      if (running || !active) return
      running = true
      if (!silent) setBusy(true)
      try {
        const result = await getPaymentStatus(orderId)
        if (!active) return
        if (result.paymentId !== paymentId || result.status !== 'pending') {
          await callback.current(() => active)
          return
        }
        setReview(result.review)
        setMessage(
          result.review
            ? 'Giao dịch chưa khớp. Vui lòng đối soát với ngân hàng, không chuyển lại.'
            : silent
              ? ''
              : 'Chưa nhận được giao dịch từ SePay. Nếu đã chuyển tiền, vui lòng chờ.',
        )
      } catch (e) {
        if (active) setMessage(errorMessage(e, 'Không kiểm tra được giao dịch. Hệ thống sẽ thử lại.'))
      } finally {
        running = false
        if (active) setBusy(false)
      }
    }
    check.current = () => void refresh(false)
    void refresh(true)
    const timer = window.setInterval(() => void refresh(true), 5000)
    return () => {
      active = false
      clearInterval(timer)
    }
  }, [orderId, paymentId])

  return { busy, message, review, check: () => check.current() }
}
