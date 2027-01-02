import { usePlanSync } from '@/hooks/usePlanSync'
import { canAccessPage } from '@/config/navigation'
import { Fragment, type ReactNode } from 'react'
import { LoaderCircle } from 'lucide-react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '@/modules/auth/hooks/useAuth'
import { PATHS } from '@/routes/paths'

export function RequireAuth({ children, platform = false }: { children: ReactNode; platform?: boolean }) {
  const { isAuthenticated, checking, session } = useAuth()
  const location = useLocation()
  usePlanSync(!platform && !checking && isAuthenticated)
  if (checking) {
    return (
      <div className="grid min-h-screen place-items-center bg-slate-50 text-slate-400">
        <LoaderCircle className="size-8 animate-spin" />
      </div>
    )
  }
  if (!isAuthenticated) return <Navigate to={PATHS.login} replace state={{ from: location.pathname }} />
  if (session?.user.role === 'admin' && !session.user.storeId && ![PATHS.storeAdministration, PATHS.products, PATHS.categories].some((path) => path === location.pathname)) {
    return <Navigate to={PATHS.storeAdministration} replace />
  }
  const isPlatformAdmin = session?.user.role === 'super_admin'
  if (platform !== isPlatformAdmin) return <Navigate to={isPlatformAdmin ? PATHS.superAdmin : PATHS.pos} replace />
  if (!platform && !canAccessPage(session?.user.role, location.pathname, session?.user.disabledFeatures)) return <Navigate to={PATHS.pos} replace />
  return <Fragment key={session?.draftId}>{children}</Fragment>
}

export function GuestOnly({ children }: { children: ReactNode }) {
  const { isAuthenticated, user } = useAuth()
  if (isAuthenticated) return <Navigate to={user?.role === 'super_admin' ? PATHS.superAdmin : PATHS.pos} replace />
  return children
}
