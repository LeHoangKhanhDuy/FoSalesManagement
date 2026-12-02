export const periods = { day: 'Ngày', month: 'Tháng', quarter: 'Quý', year: 'Năm' } as const
export type Period = keyof typeof periods
export const quarters = ['I', 'II', 'III', 'IV'] as const
export const vietnamToday = (now = new Date()) =>
  new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now)

export function revenuePeriod(period: Period, selected: string) {
  const [year, month, day] = selected.split('-')
  const quarter = Math.floor((Number(month) - 1) / 3)
  switch (period) {
    case 'day': return { date: selected, label: `Ngày ${day}/${month}/${year}` }
    case 'month': return { date: `${year}-${month}-01`, label: `Tháng ${month}/${year}` }
    case 'quarter': return { date: `${year}-${String(quarter * 3 + 1).padStart(2, '0')}-01`, label: `Quý ${quarters[quarter]}/${year}` }
    case 'year': return { date: `${year}-01-01`, label: `Năm ${year}` }
  }
}
