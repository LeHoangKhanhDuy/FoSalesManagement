export interface ShiftRow {
  id: string
  number: number
  register: string
  openedAt: string
  closedAt: string | null
  approvedAt: string | null
  cashier: { name: string }
  counted: number | null
  retained: number
  note: string
  version: number
  opening: number
}
export type CashCounts = Record<string, number>

export interface Shift extends ShiftRow {
  reserveConfirmedAt: string | null
  reserveCounts: CashCounts | null
  withdrawalCounts: CashCounts | null
  store: { name: string }
  methods: Record<'cash' | 'transfer' | 'card' | 'ewallet' | 'points', number>
  entries: { id: string; reason: string; amount: number }[]
  cashRefund: number
  income: number
  expense: number
  expected: number
  pending: number
  completed: number
  refunded: number
  revenue: number
  difference: number | null
  handover: number | null
}
export interface ShiftHistoryPage {
  items: ShiftRow[]
  staff: { id: string; name: string }[]
  next: string | null
}
