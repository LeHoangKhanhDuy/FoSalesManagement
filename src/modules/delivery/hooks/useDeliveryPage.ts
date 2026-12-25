import { useCallback, useMemo, useRef, useState } from 'react'
import { toast } from 'sonner'
import { useDebounce } from '@/hooks/useDebounce'
import { useQuery } from '@/hooks/useQuery'
import { errorMessage, HttpError } from '@/lib/http'
import { useDeliveryQuote } from '@/modules/delivery/hooks/useDeliveryQuote'
import { deliveryService as api } from '@/modules/delivery/services/delivery.service'
import type { Draft, Delivery, DriverForm, Step, Tab, Rate } from '@/modules/delivery/types/delivery.types'
import { useReceiptPrinter } from '@/modules/orders/hooks/useReceiptPrinter'
import { salesService } from '@/modules/sales/services/sales.service'

const empty = (): Draft => ({ id: crypto.randomUUID(), version: 0, name: '', phone: '', address: '', note: '', items: [], channel: 'phone', payment: 'cash', driverId: null })
export function useDeliveryPage(manager: boolean) {
  const [tab, setTab] = useState<Tab>('create')
  const [draft, setDraft] = useState(empty)
  const [keyword, setKeyword] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const [saving, setSaving] = useState(false)
  const [selected, select] = useState<Delivery | null>(null)
  const [action, setAction] = useState<Step | null>(null)
  const printer = useReceiptPrinter()
  const lock = useRef(false)
  const settings = useQuery(api.setup, null)
  const team = useQuery(api.drivers, null)
  const products = useQuery(salesService.getProducts, null, { enabled: tab === 'create' })
  const list = useQuery(api.list, { page, status, keyword: useDebounce(keyword.trim()) }, { enabled: tab === 'orders' })
  const { cart, route } = useDeliveryQuote(tab === 'create' ? settings.data : null, draft.address, draft.items)
  const catalog = useMemo(() => new Map(products.data?.map((p) => [p.id, p])), [products.data])
  const patch = useCallback((fields: Partial<Draft>) => setDraft((d) => ({ ...d, ...fields })), [])
  const quantity = useCallback((productId: string, count?: number) => {
    setDraft((d) => {
      const prev = d.items.find((i) => i.productId === productId)
      const quantity = Math.min(10000, count ?? (prev?.quantity ?? 0) + 1)
      const items = prev ? d.items.map((i) => (i === prev ? { productId, quantity } : i)) : [...d.items, { productId, quantity }]
      return { ...d, items: items.filter((i) => i.quantity >= 0) }
    })
  }, [])
  async function run(fn: () => Promise<void>) {
    if (lock.current) return false
    lock.current = true
    setSaving(true)
    try {
      await fn()
      return true
    } catch (err) {
      toast.error(errorMessage(err))
      if (err instanceof HttpError && err.code === 'STALE_ROUTE') void settings.reload().then(() => route.reload())
      return false
    } finally {
      setSaving(false)
      lock.current = false
    }
  }
  function resetList() {
    setPage(1)
    setKeyword('')
    setStatus('')
    setTab('orders')
  }
  function resume(row: Delivery) {
    setDraft({ ...row.payload, id: row.id, version: row.version, driverId: row.driverId })
    select(null)
    setTab('create')
  }
  function save(send: boolean) {
    if (draft.items.some((i) => i.quantity < 1)) return toast.error('Nhập số lượng lớn hơn 0 hoặc xóa sản phẩm.')
    if (send) {
      if (!draft.name.trim() || !/^0\d{9}$/.test(draft.phone)) return toast.error('Nhập tên và số điện thoại 10 số bắt đầu bằng 0.')
      if (!team.data?.some((d) => d.active && d.id === draft.driverId)) return toast.error('Chọn tài xế đang hoạt động.')
      if (!cart.data || !route.data || draft.items.some((i) => !catalog.has(i.productId))) return toast.error('Kiểm tra lại sản phẩm, giá và lộ trình.')
    }
    void run(async () => {
      if (send && cart.data && route.data) {
        const order = await api.dispatch(draft, cart.data.totals.total, route.data)
        void printer.print(order.id)
        toast.success('Đã giao đơn ' + order.code + ' cho tài xế')
      } else {
        await api.draft(draft)
        toast.success('Đã lưu nháp đơn giao')
      }
      setDraft(empty())
      resetList()
      void team.reload()
    })
  }
  function transition() {
    if (!selected || !action) return
    void run(async () => {
      await api.transition(selected.id, action)
      toast.success(action === 'completed' ? 'Đã xác nhận giao hàng và thu tiền' : action === 'cancelled' ? 'Đã hủy đơn giao' : 'Đã bắt đầu giao hàng')
      select(null)
      setAction(null)
      void team.reload()
      if (page > 1 && list.data?.items.length === 1) setPage(page - 1)
      else void list.reload()
    })
  }
  const saveRate = (rate: Rate) =>
    run(async () => {
      await api.saveRate(rate)
      toast.success('Đã lưu phí giao hàng')
      await settings.reload()
    })
  const saveDriver = (form: DriverForm, id?: string) =>
    run(async () => {
      await api.saveDriver(form, id)
      toast.success('Đã lưu tài xế ' + form.name)
      await team.reload()
    })
  async function reload() {
    const tasks = [settings.reload(), team.reload()]
    if (tab === 'orders') tasks.push(list.reload())
    if (tab === 'create') {
      tasks.push(products.reload())
      cart.reload()
      route.reload()
    }
    return (await Promise.all(tasks)).every(Boolean)
  }
  return {
    printer,
    tab,
    setTab,
    settings,
    team,
    products,
    list,
    cart,
    route,
    manager,
    draft,
    catalog,
    patch,
    quantity,
    save,
    saving,
    saveDriver,
    saveRate,
    keyword,
    setKeyword,
    status,
    setStatus,
    page,
    setPage,
    selected,
    select,
    action,
    setAction,
    resume,
    transition,
    reload,
  }
}
export type DeliveryPageState = ReturnType<typeof useDeliveryPage>
