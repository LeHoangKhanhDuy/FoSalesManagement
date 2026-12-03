import { useState } from 'react'
import { RefreshCw } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/Button'
import { errorMessage } from '@/lib/http'

interface RefreshButtonProps {
  onRefresh: () => Promise<boolean>
  loading?: boolean
  showLabel?: boolean
  label?: string
  compact?: boolean
  className?: string
}

export function RefreshButton({ onRefresh, loading, showLabel, label = 'Tải lại', compact, className }: RefreshButtonProps) {
  const [pending, setPending] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const busy = pending || loading

  async function refresh() {
    setAttempt((count) => count + 1)
    setPending(true)
    try {
      if (await onRefresh()) toast.success('Đã tải lại thành công')
    } catch (error) {
      toast.error(errorMessage(error))
    } finally {
      setPending(false)
    }
  }

  return (
    <Button type="button" variant={compact ? 'ghost' : 'outline'} size={showLabel ? 'md' : compact ? 'icon-sm' : 'icon'}
      title={label} aria-label={label} aria-busy={!!busy} disabled={!!busy} className={className} onClick={refresh}>
      <RefreshCw key={attempt} className={busy || attempt ? 'size-4 motion-safe:animate-spin' : 'size-4'}
        style={{ animationIterationCount: busy ? 'infinite' : 1 }} />
      {showLabel && label}
    </Button>
  )
}
