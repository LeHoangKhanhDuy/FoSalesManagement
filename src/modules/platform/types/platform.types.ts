export type Section = 'overview' | 'companies' | 'stores' | 'subscriptions'

export interface Company {
  kind: 'company'
  id: string
  name: string
  email: string
  plan: string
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
