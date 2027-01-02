import { usePlan } from '@/hooks/usePlan'
import { useCallback, useEffect, useState } from 'react'
import { customersService } from '@/modules/customers/services/customers.service'
import type { MembershipSettings } from '@/modules/customers/types/customers.types'
import type { Promotion } from '@/modules/promotions/types/promotions.types'
import type { CustomerTier } from '@/modules/sales/types/sales.types'

export interface ProductPromoBadge {
  label: string
  salePrice?: number
  tone: 'sale' | 'gift'
  title: string
}

const promotions: Promotion[] = []
const badges = new Map<string, ProductPromoBadge>()

export function useActivePromotions() {
  const plan = usePlan()
  const enabled = plan.allows('membership')
  const [membership, setMembership] = useState<MembershipSettings | null>(null)

  useEffect(() => {
    if (!enabled) return
    customersService
      .getMembership()
      .then(setMembership)
      .catch(() => setMembership(null))
  }, [enabled])

  const memberOf = useCallback(
    (tier: CustomerTier) => {
      if (!enabled) return null
      const t = membership?.tiers.find((x) => x.tier === tier)
      return t && t.discountPercent > 0 ? { tier: t.tier, label: t.label, discountPercent: t.discountPercent } : null
    },
    [membership, enabled],
  )

  return { promotions, badges, memberOf, membership }
}
