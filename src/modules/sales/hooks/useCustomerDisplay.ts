import { useEffect, useState } from 'react'
import { useAuth } from '@/modules/auth/hooks/useAuth'
import { terminalId } from '@/modules/sales/utils/customerWindow'

type Screen = { kind: 'idle' } | { kind: 'qr'; amount: number; payload: string } | { kind: 'paid'; until: number }
const idle: Screen = { kind: 'idle' }

function useChannelId(id: string) {
  const { user } = useAuth()
  return ['pos', user?.storeId, user?.id, id].join(':')
}

export function useBroadcastPayment(payload: string, amount: number, paid: boolean, enabled = true) {
  const { user } = useAuth()
  const active = enabled && !user?.disabledFeatures?.includes('display')
  const channel = useChannelId(terminalId)
  useEffect(() => {
    if (!active || !('BroadcastChannel' in window)) return
    const bus = new BroadcastChannel(channel)
    const state: Screen = paid ? { kind: 'paid', until: Date.now() + 3000 } : payload ? { kind: 'qr', payload, amount } : idle
    const send = () => bus.postMessage(state)
    const clear = () => bus.postMessage(idle)
    bus.onmessage = send
    send()
    const timer = state.kind === 'qr' ? window.setInterval(send, 2000) : undefined
    window.addEventListener('pagehide', clear)
    return () => {
      window.removeEventListener('pagehide', clear)
      clearInterval(timer)
      if (!paid) clear()
      bus.close()
    }
  }, [channel, payload, amount, paid, active])
}

export function useCustomerDisplay() {
  const [screen, setScreen] = useState<Screen>(idle)
  const channel = useChannelId(location.hash.slice(1))
  useEffect(() => {
    if (!('BroadcastChannel' in window)) return
    const bus = new BroadcastChannel(channel)
    let timer: number | undefined
    bus.onmessage = ({ data }: MessageEvent<Screen>) => {
      clearTimeout(timer)
      setScreen(data)
      const duration = data.kind === 'paid' ? Math.max(0, data.until - Date.now()) : 8000
      timer = window.setTimeout(() => setScreen(idle), duration)
    }
    bus.postMessage('ready')
    return () => {
      clearTimeout(timer)
      bus.close()
    }
  }, [channel])
  return screen
}
