import { formatCompact } from '@/lib/format'
import { money } from '@/modules/statistics/utils/report'

export function RevenueChart({ points, bars = false }: { points: { label: string; revenue: number }[]; bars?: boolean }) {
  if (!points.length) return <p className="grid h-40 place-items-center text-sm text-slate-400">Chưa có giao dịch trong kỳ</p>
  const max = Math.max(1, ...points.map((p) => p.revenue))
  const x = (i: number) => 58 + ((i + 0.5) * 522) / points.length
  const y = (n: number) => 145 - (n / max) * 123
  const path = points.map((p, i) => (i ? 'L' : 'M') + x(i) + ',' + y(p.revenue)).join(' ')
  return (
    <svg viewBox="0 0 590 170" className="h-44 w-full" preserveAspectRatio="none" role="img" aria-label={bars ? 'Doanh thu theo giờ Việt Nam' : 'Doanh thu theo thời gian'}>
      <defs>
        <linearGradient id="revenue-area" x2="0" y2="1">
          <stop stopColor="var(--color-primary-600)" stopOpacity=".4" />
          <stop offset="1" stopColor="var(--color-primary-600)" stopOpacity=".03" />
        </linearGradient>
      </defs>
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i}>
          <line x1="55" x2="584" y1={y((max * i) / 4)} y2={y((max * i) / 4)} stroke="#e2e8f0" />
          <text x="50" y={y((max * i) / 4) + 3} textAnchor="end" fontSize="10" fill="#64748b">
            {formatCompact((max * i) / 4)}đ
          </text>
        </g>
      ))}
      {!bars && (
        <>
          <path d={path + ' L' + x(points.length - 1) + ' 145 L' + x(0) + ' 145 Z'} fill="url(#revenue-area)" />
          <path d={path} fill="none" stroke="var(--color-primary-600)" strokeWidth="2.5" />
        </>
      )}
      {points.map((p, i) => (
        <g key={p.label}>
          {bars ? (
            <rect x={x(i) - 175 / points.length} y={y(p.revenue)} width={350 / points.length} height={145 - y(p.revenue)} rx="2" fill={p.revenue === max ? 'var(--color-primary-600)' : 'var(--color-primary-300)'}>
              <title>
                {p.label} · {money(p.revenue)}
              </title>
            </rect>
          ) : (
            <circle cx={x(i)} cy={y(p.revenue)} r={points.length > 60 ? 2 : 3} fill="var(--color-primary-600)">
              <title>
                {p.label} · {money(p.revenue)}
              </title>
            </circle>
          )}
          {i % Math.ceil(points.length / 8) === 0 && (
            <text x={x(i)} y="163" textAnchor="middle" fontSize="10" fill="#64748b">
              {p.label}
            </text>
          )}
        </g>
      ))}
    </svg>
  )
}
