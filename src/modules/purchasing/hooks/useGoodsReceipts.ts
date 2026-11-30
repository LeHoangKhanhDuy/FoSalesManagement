import { useState } from 'react'
import { useDebounce } from '@/hooks/useDebounce'
import { useQuery } from '@/hooks/useQuery'
import { goodsReceiptsService } from '../services/goodsReceipts.service'

interface Filters {
  keyword: string
  from?: Date
  to?: Date
  supplierId?: string
}

export function useGoodsReceipts(enabled: boolean) {
  const [filters, setFilters] = useState<Filters>({ keyword: '' })
  const [page, setPage] = useState(1)
  const keyword = useDebounce(filters.keyword.trim(), 250)
  const { from, to, supplierId } = filters
  const query = useQuery(goodsReceiptsService.list, {
    page, pageSize: 10, keyword: keyword || undefined, supplierId,
    from: from?.toISOString(),
    to: to && new Date(to.getFullYear(), to.getMonth(), to.getDate() + 1).toISOString(),
  }, { enabled })

  function updateFilters(change: Partial<Filters>) {
    setFilters((current) => ({ ...current, ...change }))
    setPage(1)
  }

  return { ...query, filters, updateFilters, setPage }
}
