import { Link } from 'react-router-dom'
import { Clock3 } from 'lucide-react'
import { PATHS } from '@/routes/paths'
import { useQuery } from '@/hooks/useQuery'
import { shifts } from '@/modules/shifts/services/shifts.service'

const current = () => shifts.get()
export function ShiftLink() {
  const { data, loading, error } = useQuery(current, null)
  return (
    <Link
      to={PATHS.shifts}
      className="inline-flex items-center gap-2 rounded-lg bg-primary-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-primary-700"
    >
      <Clock3 size={16} />
      {loading || error ? 'Ca làm việc' : data ? 'Kết ca' : 'Mở ca'}
    </Link>
  )
}
