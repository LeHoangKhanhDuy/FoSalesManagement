import { usePlan } from '@/hooks/usePlan'
import { reloadTogether } from '@/lib/reloadTogether'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { PATHS } from '@/routes/paths'
import { toast } from 'sonner'
import { useDebounce } from '@/hooks/useDebounce'
import { useQuery } from '@/hooks/useQuery'
import { errorMessage } from '@/lib/http'
import { suppliersService } from '@/modules/suppliers/services/suppliers.service'
import { purchasingService, type Suggestion } from '@/modules/purchasing/services/purchasing.service'
import type { PurchaseOrder, PurchaseOrderFormValues, PurchaseOrderItem, PurchaseOrderRow, PurchaseTab } from '@/modules/purchasing/types/purchasing.types'
import { PO_PAGE_SIZE } from '@/modules/purchasing/utils/purchasing.utils'

export type PoFormState = { mode: 'create'; items?: PurchaseOrderItem[]; supplierId?: string } | { mode: 'edit'; order: PurchaseOrder } | null

export function usePurchaseOrders(receivingOnly: boolean) {
  const navigate = useNavigate()
  const plan = usePlan()
  const [tab, setTabState] = useState<PurchaseTab>('open')
  const [keyword, setKeywordState] = useState('')
  const [page, setPage] = useState(1)
  const [form, setForm] = useState<PoFormState>(null)
  const [saving, setSaving] = useState(false)
  const [detail, setDetail] = useState<PurchaseOrder | null>(null)
  const [cancelTarget, setCancelTarget] = useState<PurchaseOrderRow | null>(null)
  useEffect(() => {
    setTabState(receivingOnly ? 'all' : 'open')
    setPage(1)
  }, [receivingOnly])
  const debounced = useDebounce(keyword, 250)

  const selection = useRef(0)
  const [overdue, setOverdue] = useState(false)
  const [from, setFrom] = useState<Date>()
  const [to, setTo] = useState<Date>()
  const end = to ? new Date(to) : null
  if (end) end.setDate(end.getDate() + 1)
  const list = useQuery(
    purchasingService.list,
    {
      page,
      pageSize: PO_PAGE_SIZE,
      keyword: debounced,
      tab,
      receivingOnly: receivingOnly || undefined,
      overdue: overdue || undefined,
      from: from?.toISOString(),
      to: end?.toISOString(),
    },
    { enabled: receivingOnly ? plan.allows('receiving') : plan.allows('purchasing') },
  )
  const summary = useQuery(purchasingService.summary, null, { enabled: plan.allows('purchasing') })
  const suppliers = useQuery(() => suppliersService.options({ status: 'active' }), null)
  const [groups, setGroups] = useState<Suggestion[][]>([])
  const reloadList = list.reload
  useEffect(() => {
    if (!receivingOnly) return
    window.addEventListener('focus', reloadList)
    return () => window.removeEventListener('focus', reloadList)
  }, [receivingOnly, reloadList])
  const reload = () => reloadTogether(list.reload(), ...(plan.allows('purchasing') ? [summary.reload()] : []))
  useEffect(() => {
    if (list.data?.page === page && !list.loading) {
      const last = Math.max(1, Math.ceil(list.data.total / PO_PAGE_SIZE))
      if (page > last) setPage(last)
    }
  }, [page, list.data, list.loading])
  const openOrder = async (row: PurchaseOrderRow, mode: 'detail' | 'edit') => {
    const request = ++selection.current
    try {
      const order = await purchasingService.detail(row.id)
      if (request !== selection.current) return
      setDetail(mode === 'detail' ? order : null)
      if (mode === 'edit') setForm({ mode, order })
    } catch (e) {
      toast.error(errorMessage(e))
    }
  }
  const [picking, setPicking] = useState(false)
  const openCreate = useCallback((supplierId?: string) => {
    selection.current++
    if (supplierId) setForm({ mode: 'create', supplierId })
    else setPicking(true)
  }, [])
  const reviewOrders = (orders: Suggestion[][]) => {
    setPicking(false)
    if (orders.length === 1) setForm({ mode: 'create', supplierId: orders[0][0].supplierId, items: orders[0] })
    else setGroups(orders)
  }
  const setTab = useCallback((t: PurchaseTab) => {
    setTabState(t)
    setPage(1)
  }, [])
  const setKeyword = useCallback((k: string) => {
    setKeywordState(k)
    setPage(1)
  }, [])

  const submitForm = async (values: PurchaseOrderFormValues, place: boolean) => {
    if (!form) return
    setSaving(true)
    try {
      const saved = await purchasingService.savePurchaseOrder(form.mode === 'edit' ? form.order.id : null, values, place)
      reload()
      if (place && form.mode === 'edit') {
        setForm({ mode: 'edit', order: saved })
        await purchasingService.placeOrder(saved.id)
        reload()
      }
      toast.success(place ? `Đã gửi đơn ${saved.code} cho nhà cung cấp` : `Đã lưu nháp ${saved.code}`)
      setForm(null)
    } catch (e) {
      toast.error(errorMessage(e))
    } finally {
      setSaving(false)
    }
  }

  const bindDeliveryNote = async (id: string, supplierDocNo: string) => {
    const updated = await purchasingService.bindDeliveryNote(id, supplierDocNo)
    setDetail((current) => (current?.id === updated.id ? updated : current))
    list.reload()
    toast.success('Đã lưu số phiếu giao')
  }

  const placeOrder = async (order: PurchaseOrderRow) => {
    try {
      const updated = await purchasingService.placeOrder(order.id)
      setDetail((d) => (d?.id === updated.id ? updated : d))
      reload()
      toast.success(`Đã gửi đơn ${order.code} cho nhà cung cấp`)
    } catch {
      toast.error('Gửi đơn thất bại')
    }
  }

  const confirmCancel = async (reason: string) => {
    if (!cancelTarget) return
    try {
      await purchasingService.cancelOrder(cancelTarget.id, reason)
      setDetail(null)
      reload()
      toast.success(`Đã hủy đơn ${cancelTarget.code}`)
      setCancelTarget(null)
    } catch {
      toast.error('Hủy đơn thất bại')
    }
  }

  return {
    summary: summary.data,
    counts: list.data?.tabCounts ?? { open: 0, all: 0, draft: 0, partial: 0, ordered: 0, completed: 0, cancelled: 0 },
    paged: list.data?.items ?? [],
    total: list.data?.total ?? 0,
    loading: list.loading,
    error: list.error ?? summary.error ?? suppliers.error,
    page,
    setPage,
    tab,
    setTab,
    keyword,
    setKeyword,
    reload,
    suppliers: suppliers.data ?? [],
    groups,
    picking,
    reviewOrders,
    closePicker: () => setPicking(false),
    closeGroups: (completed = false) => {
      setGroups([])
      if (completed) {
        setTab('draft')
        setKeyword('')
        setOverdue(false)
        setFrom(undefined)
        setTo(undefined)
      }
      reload()
    },
    savedGroup: (id: string) => setGroups((rows) => rows.filter((group) => group[0].supplierId !== id)),
    editGroup: (items: Suggestion[]) => {
      setGroups([])
      setForm({ mode: 'create', supplierId: items[0].supplierId, items })
    },
    overdue,
    from,
    to,
    setOverdue: (v: boolean) => {
      setOverdue(v)
      setPage(1)
    },
    setFrom: (v?: Date) => {
      setFrom(v)
      setPage(1)
    },
    setTo: (v?: Date) => {
      setTo(v)
      setPage(1)
    },
    form,
    openCreate,
    openEdit: (o: PurchaseOrderRow) => openOrder(o, 'edit'),
    closeForm: () => !saving && setForm(null),
    submitForm,
    saving,
    detail,
    openDetail: (o: PurchaseOrderRow) => openOrder(o, 'detail'),
    closeDetail: () => {
      selection.current++
      setDetail(null)
    },
    bindDeliveryNote,
    placeOrder,
    cancelTarget,
    requestCancel: setCancelTarget,
    closeCancel: () => setCancelTarget(null),
    confirmCancel,
    receivingOnly,
    startReceiving: (order: PurchaseOrderRow) => navigate(order.status === 'receiving' ? `${PATHS.receiving}/${encodeURIComponent(order.id)}` : PATHS.receiving),
  }
}
