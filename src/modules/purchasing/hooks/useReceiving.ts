import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { toast } from 'sonner'
import { useBarcodeScanner } from '@/hooks/useBarcodeScanner'
import { errorMessage, HttpError } from '@/lib/http'
import { uploadImage } from '@/lib/uploadImage'
import { playTone } from '@/lib/sound'
import { purchasingService } from '@/modules/purchasing/services/purchasing.service'
import type { GoodsReceipt, PurchaseOrder, ReceivingCheckIn, ReceivingDraft, ReceivingLine, ReceivingScan } from '@/modules/purchasing/types/purchasing.types'
import { createReceivingDraft, getLineState, summarizeReceiving } from '@/modules/purchasing/utils/receiving.utils'

export interface ScanFlash {
  key: number
  tone: 'success' | 'complete' | 'warning' | 'error'
  title: string
  detail: string
  productId?: string
}

interface Options {
  order: PurchaseOrder
  onUpdate: (order: PurchaseOrder, stockChanged?: boolean) => void
  onClose: () => void
}

export function useReceiving({ order, onUpdate, onClose }: Options) {
  const [draft, setDraft] = useState<ReceivingDraft>(() => {
    const initial = structuredClone(order.draftReceipt) ?? createReceivingDraft(order)
    initial.checkIn.supplierDocNo ||= order.supplierDocNo ?? ''
    return { ...initial, receiptKey: initial.receiptKey ?? crypto.randomUUID() }
  })
  const [flash, setFlash] = useState<ScanFlash | null>(null)
  const [uploadingId, setUploadingId] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [receipt, setReceipt] = useState<GoodsReceipt | null>(null)
  const flashKey = useRef(0)
  const autosaveTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const pendingSave = useRef<Promise<unknown>>(Promise.resolve())
  const finished = useRef(false)
  const summary = useMemo(() => summarizeReceiving(draft.lines), [draft.lines])

  const version = useRef(order.draftVersion ?? 0)
  const saved = useRef<ReceivingDraft | null>(order.draftReceipt?.receiptKey ? draft : null)
  const [conflict, setConflict] = useState<false | 'locked' | 'changed'>(false)
  const persist = useCallback(async (value: ReceivingDraft) => {
    if (saved.current === value) return
    const result = await purchasingService.saveReceivingDraft(order.id, value, version.current)
    version.current = result.version
    saved.current = value
  }, [order.id])

  const reportError = useCallback((e: unknown) => {
    if (e instanceof HttpError && (e.code === 'PURCHASE_RECEIVING_CONFLICT' || e.code === 'PURCHASE_RECEIVING_LOCKED')) setConflict(e.code === 'PURCHASE_RECEIVING_LOCKED' ? 'locked' : 'changed')
    toast.error(errorMessage(e))
  }, [])

  const takeOver = async () => {
    if (finished.current || conflict !== 'locked') return
    finished.current = true
    setSubmitting(true)
    try {
      await pendingSave.current
      const latest = await purchasingService.detail(order.id)
      if (!latest.draftReceipt || latest.draftVersion == null) throw new Error('Phiên nhận hàng đã kết thúc')
      const next = { ...latest.draftReceipt, receiptKey: latest.draftReceipt.receiptKey ?? crypto.randomUUID() }
      const result = await purchasingService.saveReceivingDraft(order.id, next, latest.draftVersion, true)
      version.current = result.version
      saved.current = next
      setDraft(next)
      setConflict(false)
    } catch (e) {
      reportError(e)
    } finally {
      finished.current = false
      setSubmitting(false)
    }
  }

  useEffect(() => {
    if (receipt || conflict || finished.current || draft.step === 'check-in') return
    autosaveTimer.current = setTimeout(() => {
      pendingSave.current = pendingSave.current.then(() => persist(draft)).catch(reportError)
    }, 600)
    return () => clearTimeout(autosaveTimer.current)
  }, [draft, receipt, conflict, persist, reportError])

  const setCheckIn = (patch: Partial<ReceivingCheckIn>) => setDraft((d) => ({ ...d, checkIn: { ...d.checkIn, ...patch } }))
  const setStep = (step: ReceivingDraft['step']) => setDraft((d) => ({ ...d, step }))
  const setNote = (note: string) => setDraft((d) => ({ ...d, note }))
  const setApprovedBy = (approvedBy: string) => setDraft((d) => ({ ...d, approvedBy }))

  const updateLine = useCallback((productId: string, patch: Partial<ReceivingLine>) => {
    if (patch.scannedQty !== undefined) setFlash(null)
    setDraft((d) => ({ ...d, lines: d.lines.map((l) => (l.productId === productId ? { ...l, ...(patch.scannedQty !== undefined && { beforeCheck: undefined }), ...patch, damagedQty: Math.min(patch.damagedQty ?? l.damagedQty, patch.scannedQty ?? l.scannedQty) } : l)) }))
  }, [])

  const uploadDamageImage = async (productId: string, file: File) => {
    if (finished.current || conflict || uploadingId) return
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Ảnh tối đa 5 MB')
      return
    }
    setUploadingId(productId)
    try {
      const damageImageUrl = await uploadImage(file)
      updateLine(productId, { damageImageUrl })
    } catch (error) {
      toast.error(errorMessage(error))
    } finally {
      setUploadingId(null)
    }
  }

  const notify = useCallback((f: Omit<ScanFlash, 'key'>) => {
    flashKey.current += 1
    setFlash({ ...f, key: flashKey.current })
    playTone(f.tone)
  }, [])

  const draftRef = useRef(draft)
  draftRef.current = draft

  const addQuantity = useCallback(
    (productId: string, quantity: number) => {
      const d = draftRef.current
      const lines = d.lines
      const line = lines.find((item) => item.productId === productId)
      if (!line || line.scannedQty + quantity > 1_000_000) return
      const next = { ...line, beforeCheck: undefined, scannedQty: Math.max(0, line.scannedQty + quantity) }
      next.damagedQty = Math.min(next.damagedQty, next.scannedQty)
      const state = getLineState(next)
      const result: ReceivingScan['result'] = state === 'extra' ? 'extra' : state === 'over' ? 'over' : state === 'complete' ? 'complete' : 'ok'
      const scan: ReceivingScan = { id: crypto.randomUUID(), productId, name: next.name, barcode: next.barcode, quantity, result, at: new Date().toISOString() }
      const nextDraft: ReceivingDraft = {
        ...d,
        lines: lines.map((l) => (l.productId === productId ? next : l)),
        scans: quantity > 0 ? [scan, ...d.scans].slice(0, 50) : d.scans,
      }
      draftRef.current = nextDraft
      setDraft(nextDraft)
      if (quantity <= 0) return setFlash(null)
      notify({
        tone: result === 'ok' ? 'success' : result === 'complete' ? 'complete' : result === 'over' ? 'warning' : 'error',
        title:
          result === 'extra' ? 'Hàng không có trong đơn' : result === 'over' ? 'Vượt số lượng đặt' : result === 'complete' ? 'Đã đủ số lượng' : `+${quantity} ${next.unit.toLowerCase()}`,
        detail: result === 'extra' ? `${next.name} | đã quét ${next.scannedQty}` : `${next.name} | ${next.scannedQty}/${next.expectedQty}`,
        productId,
      })
    },
    [notify],
  )

  const scanCode = useCallback(
    (raw: string) => {
      const code = raw.trim()
      if (!code || finished.current || conflict) return
      const item = order.items.find((item) => item.barcode === code)
      if (item && draftRef.current.lines.some((line) => line.productId === item.productId)) {
        addQuantity(item.productId, 1)
      } else {
        notify({ tone: 'error', title: 'Không thể quét sản phẩm', detail: `Mã "${code}" không thuộc dòng hàng đang chờ nhận` })
      }
    },
    [order.items, conflict, addQuantity, notify],
  )

  useBarcodeScanner(scanCode, { enabled: draft.step === 'count' && !receipt && !conflict && !submitting && !uploadingId })

  const undoLastScan = () => {
    const last = draft.scans[0]
    if (!last) return
    setFlash(null)
    setDraft((d) => ({
      ...d,
      scans: d.scans.slice(1),
      lines: d.lines
        .map((l) => (l.productId === last.productId ? { ...l, beforeCheck: undefined, scannedQty: Math.max(0, l.scannedQty - last.quantity), damagedQty: Math.min(l.damagedQty, Math.max(0, l.scannedQty - last.quantity)) } : l))
        .filter((l) => !(l.extra && l.scannedQty === 0)),
    }))
    toast.info(`Đã hoàn tác: ${last.name} (−${last.quantity})`)
  }

  const removeExtra = (productId: string) => setDraft((d) => ({ ...d, lines: d.lines.filter((l) => l.productId !== productId) }))

  const finish = async (action: 'pause' | 'discard' | 'complete') => {
    if (finished.current || conflict || uploadingId) return
    finished.current = true
    setSubmitting(true)
    clearTimeout(autosaveTimer.current)
    try {
      await pendingSave.current
      if (action === 'discard') {
        onUpdate(await purchasingService.discard(order.id, version.current))
        toast.info('Đã hủy phiên kiểm đếm')
        onClose()
        return
      }
      await persist(draft)
      if (action === 'pause') {
        onUpdate({ ...order, status: 'receiving', draftVersion: version.current, draftReceipt: draft })
        toast.success('Đã lưu tiến độ kiểm đếm')
        onClose()
        return
      }
      const result = await purchasingService.completeReceiving(order.id, draft, draft.receiptKey!, version.current)
      setReceipt(result.receipt)
      onUpdate(result.order, true)
      playTone('complete')
    } catch (e) {
      finished.current = false
      reportError(e)
    } finally {
      setSubmitting(false)
    }
  }

  return {
    draft,
    summary,
    flash,
    receipt,
    submitting,
    uploadingId,
    uploadDamageImage,
    setCheckIn,
    setStep,
    setNote,
    setApprovedBy,
    updateLine,
    addQuantity,
    scanCode,
    undoLastScan,
    removeExtra,
    conflict,
    takeOver,
    pause: () => finish('pause'),
    discard: () => finish('discard'),
    complete: () => finish('complete'),
  }
}
