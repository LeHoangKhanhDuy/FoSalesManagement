import { removeAccents } from '@/lib/format'
import { http } from '@/lib/http'

interface BankResponse {
  bin: string
  label: string
  logo: string
  keywords: string
}

export type Bank = Omit<BankResponse, 'keywords'> & { search: string }

export async function getBanks(): Promise<Bank[]> {
  const banks = await http.get<BankResponse[]>('/api/payments/banks')
  return banks.map(({ keywords, ...bank }) => ({ ...bank, search: removeAccents(keywords) }))
}
