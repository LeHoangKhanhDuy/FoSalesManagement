import type { ReactNode } from 'react'
import type { Feature } from '@/config/plan'
import { usePlan } from '@/hooks/usePlan'

export function PlanFeature({ name, children }: { name: Feature; children: ReactNode }) {
  return usePlan().allows(name) ? children : null
}
