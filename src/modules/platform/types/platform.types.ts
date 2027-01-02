import type { PlanRules } from '@/config/plan'
export type Section = 'overview' | 'companies' | 'stores' | 'subscriptions'

export interface Plan extends PlanRules {
  paymentMethods: ('cash' | 'transfer' | 'card' | 'ewallet')[]
  id: string
  name: string
  price: number | null
  billingCycle: 'free' | 'monthly' | 'yearly' | null
  active: boolean
  _count: { companies: number }
}

export type PlanAction = { kind: 'configure'; plan?: Plan } | { kind: 'renew' | 'cancel'; company: Company }

export interface Company {
  adminUser?: { username: string; phone: string } | null
  adminUserId?: string | null
  cancelled?: boolean
  kind: 'company'
  logoVersion?: string | null
  id: string
  name: string
  email: string
  plan: string
  startDate: string | null
  expires: string
  active: boolean
}

export interface Branch {
  kind: 'branch'
  id: string
  companyId: string
  name: string
  code: string
  address: string
  active: boolean
}

export type Entity = Company | Branch
