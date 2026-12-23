import { useState } from 'react'
import { useDebounce } from '@/hooks/useDebounce'
import { removeAccents } from '@/lib/format'
import type { Branch, Company, Entity, Section } from '@/modules/platform/types/platform.types'

const normalize = (value: string) => removeAccents(value.trim()).toLowerCase()
const todayVN = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date())

export function usePlatformPage() {
  const [section, setSection] = useState<Section>('overview')
  const [records, setRecords] = useState<Entity[]>([])
  const [selected, select] = useState<Entity>()
  const [editing, setEditing] = useState(false)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('')
  const [owner, setOwner] = useState('')
  const [page, setPage] = useState(1)
  const keyword = normalize(useDebounce(query))
  const companies = records.filter((item): item is Company => item.kind === 'company')
  const stores = records.filter((item): item is Branch => item.kind === 'branch')
  const byId = new Map(companies.map(company => [company.id, company]))
  const today = todayVN()
  const status = (item: Entity) => {
    const company = item.kind === 'company' ? item : byId.get(item.companyId)
    if (!item.active || !company?.active) return 'Tạm khóa'
    return company.expires < today ? 'Hết hạn' : 'Hoạt động'
  }
  const branches = section === 'stores'
  const subscriptions = section === 'subscriptions'
  const source: Entity[] = branches ? stores : subscriptions
    ? [...companies].sort((a, b) => a.expires.localeCompare(b.expires))
    : companies
  const filtered = source.filter(item => {
    if (filter && status(item) !== filter) return false
    if (item.kind === 'branch' && owner && item.companyId !== owner) return false
    const extra = item.kind === 'branch'
      ? [item.code, item.address, byId.get(item.companyId)?.name]
      : [item.email, item.plan]
    return normalize([item.name, ...extra].join(' ')).includes(keyword)
  })
  const pageSize = 10
  const current = Math.min(page, Math.ceil(filtered.length / pageSize) || 1)
  const start = (current - 1) * pageSize

  function navigate(next: Section, companyId = '') {
    setSection(next)
    setQuery('')
    setOwner(companyId)
    setFilter('')
    setPage(1)
    select(undefined)
  }

  function open(item: Entity, edit = false) {
    select(item)
    setEditing(edit)
  }

  function create() {
    const base = { name: '', active: true, id: '' }
    if (branches && companies.length) {
      open({ ...base, kind: 'branch', companyId: owner, address: '', code: '' }, true)
    } else {
      open({ ...base, kind: 'company', email: '', plan: 'Dùng thử', expires: '' }, true)
    }
  }

  function save(item: Entity) {
    if (item.kind === 'branch' && stores.some(s => s.id !== item.id && s.companyId === item.companyId &&
      normalize(s.code) === normalize(item.code))) return 'Mã cửa hàng đã tồn tại trong công ty này.'
    const saved = { ...item, id: item.id || crypto.randomUUID() }
    setRecords(prev => item.id ? prev.map(row => row.id === item.id ? saved : row) : [saved, ...prev])
    if (!item.id) navigate(item.kind === 'branch' ? 'stores' : 'companies')
    open(saved)
  }

  return {
    section, navigate, companies, stores, byId, status, branches, subscriptions, selected, open,
    editing, create, save, close: () => select(undefined), query, filter, owner,
    search: (value: string) => { setQuery(value); setPage(1) },
    changeStatus: (value: string) => { setFilter(value); setPage(1) },
    changeOwner: (value: string) => { setOwner(value); setPage(1) },
    page: current, pageSize, setPage, start, total: filtered.length, rows: filtered.slice(start, start + pageSize),
  }
}

export type PlatformState = ReturnType<typeof usePlatformPage>
