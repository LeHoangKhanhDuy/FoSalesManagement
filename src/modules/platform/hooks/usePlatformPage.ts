import { planStatus, todayVN } from '@/modules/platform/utils/planDates'
import { platformApi, type AdminInput } from '@/modules/platform/services/platform.service'
import { toast } from 'sonner'
import { useEffect, useState } from 'react'
import { useDebounce } from '@/hooks/useDebounce'
import { removeAccents } from '@/lib/format'
import type { Branch, Company, Entity, Plan, PlanAction, Section } from '@/modules/platform/types/platform.types'

const normalize = (value: string) => removeAccents(value.trim()).toLowerCase()

export function usePlatformPage() {
  const [section, setSection] = useState<Section>('overview')
  const [records, setRecords] = useState<Entity[]>([])
  const [plans, setPlans] = useState<Plan[]>([])
  const [action, setAction] = useState<PlanAction>()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [revision, setRevision] = useState(0)
  const reload = () => setRevision((value) => value + 1)

  useEffect(() => {
    let active = true
    if (!revision) setLoading(true)
    setError('')
    Promise.all([platformApi.list(), platformApi.plans()])
      .then(([data, catalog]) => {
        if (!active) return
        setRecords(data)
        setPlans(catalog)
      })
      .catch(() => {
        if (active) setError('Không thể tải dữ liệu quản trị.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [revision])

  const [selected, select] = useState<Entity>()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [editing, setEditing] = useState(false)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('')
  const [owner, setOwner] = useState('')
  const [page, setPage] = useState(1)
  const keyword = normalize(useDebounce(query))
  const companies = records.filter((item): item is Company => item.kind === 'company')
  const stores = records.filter((item): item is Branch => item.kind === 'branch')
  const byId = new Map(companies.map((company) => [company.id, company]))
  const today = todayVN()
  const status = (item: Entity) => {
    const company = item.kind === 'company' ? item : byId.get(item.companyId)
    if (company?.cancelled) return 'Đã hủy gói'
    if (!item.active || !company?.active) return 'Tạm khóa'
    if (company.startDate && company.startDate > today) return 'Chưa bắt đầu'
    return company.expires < today ? 'Hết hạn' : 'Hoạt động'
  }
  const branches = section === 'stores'
  const subscriptions = section === 'subscriptions'
  const source: Entity[] = branches ? stores : companies
  const filteredPlans = plans.filter((plan) => normalize(plan.name).includes(keyword) && (!filter || filter === planStatus(plan)))

  const filtered = source.filter((item) => {
    if (filter && status(item) !== filter) return false
    if (item.kind === 'branch' && owner && item.companyId !== owner) return false
    const extra = item.kind === 'branch' ? [item.code, item.address, byId.get(item.companyId)?.name] : [item.email, item.plan]
    return normalize([item.name, ...extra].join(' ')).includes(keyword)
  })
  const pageSize = 10
  const total = subscriptions ? filteredPlans.length : filtered.length
  const current = Math.min(page, Math.ceil(total / pageSize) || 1)
  const start = (current - 1) * pageSize

  function navigate(next: Section, companyId = '') {
    setSection(next)
    setQuery('')
    setOwner(companyId)
    setFilter('')
    setPage(1)
    setDrawerOpen(false)
  }

  function open(item: Entity, edit = false) {
    setDrawerOpen(true)
    select(item)
    setEditing(edit)
  }

  async function submitAction(target: PlanAction, form: FormData) {
    const text = (key: string) => String(form.get(key) ?? '').trim()
    if (saving) return
    setSaving(true)
    try {
      if (target.kind === 'configure') {
        if (!text('name')) return 'Vui lòng nhập tên gói.'
        await platformApi.savePlan(
          {
            disabledFeatures: form.getAll('disabledFeatures') as Plan['disabledFeatures'],
            storeLimit: form.get('storeLimit') ? Number(form.get('storeLimit')) : null,
            staffLimit: form.get('staffLimit') ? Number(form.get('staffLimit')) : null,
            productLimit: form.get('productLimit') ? Number(form.get('productLimit')) : null,
            monthlyOrderLimit: form.get('monthlyOrderLimit') ? Number(form.get('monthlyOrderLimit')) : null,
            paymentMethods: form.getAll('paymentMethods') as Plan['paymentMethods'],
            name: text('name'),
            price: Number(text('price')),
            billingCycle: text('billingCycle') as Plan['billingCycle'],
            active: form.has('active'),
          },
          target.plan?.id,
        )
      } else if (target.kind === 'cancel') {
        await platformApi.cancel(target.company.id)
      } else {
        if (!text('plan') || !text('startDate') || !text('expires')) return 'Vui lòng chọn gói, ngày bắt đầu và ngày kết thúc.'
        await platformApi.renew(target.company.id, text('plan'), text('startDate'), text('expires'))
      }
      setAction(undefined)
      reload()
      toast.success(target.kind === 'cancel' ? 'Đã hủy gói dịch vụ' : 'Đã lưu thay đổi')
    } catch (cause) {
      return cause instanceof Error ? cause.message : 'Không thể cập nhật gói dịch vụ.'
    } finally {
      setSaving(false)
    }
  }

  function create() {
    if (subscriptions) return setAction({ kind: 'configure' })
    const base = { name: '', active: true, id: '' }
    if (branches && companies.length) {
      open({ ...base, kind: 'branch', companyId: owner, address: '', code: '' }, true)
    } else {
      open({ ...base, kind: 'company', email: '', plan: '', startDate: null, expires: '' }, true)
    }
  }

  async function save(item: Entity, admin?: AdminInput, logo?: File | null) {
    if (saving) return
    setSaving(true)
    try {
      const result = await platformApi.save(item, admin, logo)
      const saved = { ...item, ...result }
      const { id } = saved
      setRecords((prev) => (item.id ? prev.map((row) => (row.id === id ? saved : row)) : [saved, ...prev]))
      if (!item.id) navigate(item.kind === 'branch' ? 'stores' : 'companies')
      else if (item.kind === 'company') setDrawerOpen(false)
      else open(saved)
      reload()
      toast.success('Đã lưu thay đổi')
    } catch (cause) {
      return cause instanceof Error ? cause.message : 'Không thể lưu thay đổi.'
    } finally {
      setSaving(false)
    }
  }

  return {
    today,
    plans,
    action,
    setAction,
    submitAction,
    planRows: filteredPlans.slice(start, start + pageSize),
    section,
    navigate,
    companies,
    stores,
    byId,
    status,
    branches,
    subscriptions,
    selected,
    open,
    loading,
    saving,
    error,
    reload,
    editing,
    create,
    save,
    drawerOpen,
    query,
    filter,
    owner,
    close: () => {
      if (!saving) setDrawerOpen(false)
    },
    onExited: () => select(undefined),
    search: (value: string) => {
      setQuery(value)
      setPage(1)
    },
    changeStatus: (value: string) => {
      setFilter(value)
      setPage(1)
    },
    changeOwner: (value: string) => {
      setOwner(value)
      setPage(1)
    },
    page: current,
    pageSize,
    setPage,
    start,
    total,
    rows: filtered.slice(start, start + pageSize),
  }
}

export type PlatformState = ReturnType<typeof usePlatformPage>
