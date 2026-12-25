import type { QuoteItem } from '@/modules/orders/types/orders.types'
export interface Rate {
  price: number
  freeMeters: number
}
export interface Setup {
  rate: Rate | null
  configured: boolean
  store: { name: string; code: string; address: string | null }
}
export interface DriverForm {
  name: string
  phone: string
  plate: string
  active: boolean
}
export interface Driver extends DriverForm {
  id: string
  _count: { deliveries: number }
}
export interface Proof {
  meters: number
  expires: number
  signature: string
}
export interface RouteQuote extends Proof {
  rate: Rate
  origin: string
  destination: string
  minutes: number
  image: string
  fee: number
  start: string
  end: string
}
export const CHANNELS = { phone: 'Điện thoại', facebook: 'Facebook', zalo: 'Zalo', other: 'Khác' }
export const PAYMENTS = { cash: 'Tiền mặt (COD)', transfer: 'Chuyển khoản' }
export const STATUS = {
  draft: { label: 'Nháp', tone: 'violet' },
  assigned: { label: 'Đã giao tài xế', tone: 'warning' },
  delivering: { label: 'Đang giao', tone: 'info' },
  completed: { label: 'Đã giao', tone: 'success' },
  cancelled: { label: 'Đã hủy', tone: 'neutral' },
} as const
export type Status = keyof typeof STATUS
export type Step = Exclude<Status, 'draft' | 'assigned'>
export interface Recipient {
  name: string
  phone: string
  address: string
  channel: keyof typeof CHANNELS
  payment: keyof typeof PAYMENTS
  note: string
  items: QuoteItem[]
}
export interface Identity {
  id: string
  driverId: string | null
  version: number
}
export interface Draft extends Recipient, Identity {}
export interface Delivery extends Identity {
  orderId: string | null
  status: Status
  createdAt: string
  payload: Recipient
  driver: DriverForm | null
  order: { code: string; total: number; lines: { name: string; quantity: number; unit: string; isGift: boolean }[] } | null
  meters: number | null
  fee: number | null
}
export interface DeliveryList {
  items: Delivery[]
  counts: Partial<Record<Status, number>>
  total: number
}
export type Tab = 'create' | 'orders' | 'drivers' | 'settings'
