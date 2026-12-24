import { useState } from 'react'
import { toast } from 'sonner'
import { useQuery } from '@/hooks/useQuery'
import { errorMessage } from '@/lib/http'
import { storesService } from '@/modules/stores/services/stores.service'
import { shifts } from '@/modules/shifts/services/shifts.service'
import type { Shift } from '@/modules/shifts/types/shifts.types'

export function useShift(id: string) {
  const { data, setData, loading, error, reload } = useQuery(shifts.get, id)
  const [register, setRegister] = useState('Quầy 01')
  const settings = useQuery(storesService.current, null, { enabled: !loading && !data && !error })
  const cashFloat = settings.data?.cashFloat
  const [busy, setBusy] = useState(false)
  async function run(fn: () => Promise<Shift>, print = false) {
    if (busy) return false
    setBusy(true)
    try {
      const result = await fn()
      setData(result)
      toast.success('Đã cập nhật ca làm việc')
      if (print) requestAnimationFrame(() => requestAnimationFrame(() => window.print()))
      return true
    } catch (e) {
      toast.error(errorMessage(e))
      return false
    } finally {
      setBusy(false)
    }
  }
  return { data, loading, error, reload, register, setRegister, settings, cashFloat, busy, run }
}
