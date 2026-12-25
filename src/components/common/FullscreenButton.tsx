import { useEffect, useState } from 'react'
import { Maximize, Minimize } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/Button'

export function FullscreenButton() {
  const [active, setActive] = useState(!!document.fullscreenElement)

  useEffect(() => {
    const sync = () => setActive(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', sync)
    return () => document.removeEventListener('fullscreenchange', sync)
  }, [])

  async function toggle() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      toast.error('Không thể chuyển chế độ toàn màn hình')
    }
  }

  if (!document.fullscreenEnabled) return null
  const Icon = active ? Minimize : Maximize
  return (
    <Button variant="outline" onClick={toggle} leftIcon={<Icon className="size-4" />}>
      {active ? 'Thoát toàn màn hình' : 'Toàn màn hình'}
    </Button>
  )
}
