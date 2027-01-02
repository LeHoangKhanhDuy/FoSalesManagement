import { useEffect } from 'react'
import { authStore } from '@/modules/auth/utils/auth.utils'
import { authService } from '@/modules/auth/services/auth.service'

export function usePlanSync(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return
    let revision = 0
    let timer: number
    const refresh = () => {
      window.clearTimeout(timer)
      const current = ++revision
      timer = window.setTimeout(async () => {
        const session = authStore.get()
        if (!session || session.user.role === 'super_admin') return
        const latest = await authService.me().catch(() => null)
        if (!latest || revision !== current || authStore.get() !== session || session.user.id !== latest.id) return
        const fields = ({ disabledFeatures, reachedLimits, limitedResources, qrEnabled }: typeof latest) => ({ disabledFeatures, reachedLimits, limitedResources, qrEnabled })
        const access = fields(latest)
        if (JSON.stringify(access) !== JSON.stringify(fields(session.user))) authStore.set({ ...session, user: { ...session.user, ...access } })
      }, 250)
    }
    const usage = () => {
      if (authStore.get()?.user.limitedResources?.length) refresh()
    }
    window.addEventListener('plan:usage', usage)
    window.addEventListener('focus', refresh)
    window.addEventListener('plan:refresh', refresh)
    const interval = window.setInterval(() => {
      if (!document.hidden) refresh()
    }, 120000)
    return () => {
      revision++
      window.clearTimeout(timer)
      window.clearInterval(interval)
      window.removeEventListener('plan:usage', usage)
      window.removeEventListener('focus', refresh)
      window.removeEventListener('plan:refresh', refresh)
    }
  }, [enabled])
}
