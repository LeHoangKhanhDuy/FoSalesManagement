import { Badge } from '@/components/ui/Badge'
import type { RestockStatus } from '@/modules/orders/services/returns.service'

export function RestockBadge({ status }: { status: RestockStatus | null }) {
  if (!status) return <>—</>
  if (status === 'all') return <Badge tone="success">Nhập lại kho</Badge>
  if (status === 'partial') {
    return <Badge tone="warning" className="bg-orange-50 text-orange-700 ring-orange-100">Nhập lại kho một phần</Badge>
  }
  return <Badge tone="neutral">Không nhập lại kho</Badge>
}
