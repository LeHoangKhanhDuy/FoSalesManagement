import type { LucideIcon } from 'lucide-react'

import type { UserRole } from '@/modules/auth/types/auth.types'

export interface NavItem {
  label: string
  path: string
  icon: LucideIcon
  roles?: readonly UserRole[]
  badge?: string
}

export interface NavGroup {
  title: string
  items: NavItem[]
}
