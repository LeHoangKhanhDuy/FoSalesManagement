import { useState } from 'react'
import type { CashCounts } from '../types/shifts.types'

export const denominations = [500000, 200000, 100000, 50000, 20000, 10000, 5000, 2000, 1000]

export function useCashCount(saved: CashCounts | null) {
  const [counts, setCounts] = useState<CashCounts>(() => {
    if (!saved) return {}
    return Object.fromEntries(denominations.filter((value) => saved[value]).map((value) => [value, saved[value]]))
  })
  const total = denominations.reduce((sum, value) => sum + value * (counts[value] ?? 0), 0)
  return { counts, setCounts, total }
}
