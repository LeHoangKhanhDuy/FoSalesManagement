import { http } from '@/lib/http'
import type { Setup, Rate, Driver, DriverForm, DeliveryList, Draft, Proof, RouteQuote, Step } from '@/modules/delivery/types/delivery.types'
const BASE = '/api/deliveries'
export const deliveryService = {
  setup: () => http.get<Setup>(BASE + '/settings'),
  saveRate: (rate: Rate) => http.put<Rate>(BASE + '/settings', rate),
  drivers: () => http.get<Driver[]>(BASE + '/drivers'),
  saveDriver: (data: DriverForm, id?: string) => (id ? http.patch(BASE + '/drivers/' + id, data) : http.post(BASE + '/drivers', data)),
  list: (params: { keyword: string; page: number; status: string }) => http.get<DeliveryList>(BASE, { params }),
  quote: (address: string, signal: AbortSignal) => http.post<RouteQuote>(BASE + '/quote', { address }, { signal }),
  draft: (draft: Draft) => http.put(BASE + '/draft', draft),
  dispatch: (draft: Draft, expectedTotal: number, { signature, meters, expires }: Proof) =>
    http.post<{ id: string; code: string }>(BASE, { ...draft, expectedTotal, proof: { signature, meters, expires } }),
  transition: (id: string, status: Step) => http.patch(BASE + '/' + id, { status }),
}
