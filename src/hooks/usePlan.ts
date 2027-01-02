import { useAuth } from '@/modules/auth/hooks/useAuth'
import type { Feature, Resource } from '@/config/plan'

export function usePlan() {
  const { user } = useAuth()
  return {
    qrEnabled: user?.qrEnabled !== false,
    allows: (feature: Feature) => !user?.disabledFeatures?.includes(feature),
    canCreate: (key: Resource) => !user?.reachedLimits?.includes(key),
  }
}
