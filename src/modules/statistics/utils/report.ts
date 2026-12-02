import type { RevenueBucket } from "../services/statistics.service"

export const money = (value: number) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value)
export const dateLabel = (day: string) => day.split('-').reverse().join('/')
export const calendarDate = (day: string) => new Date(day + 'T12:00:00')
export const dateKey = (d: Date) => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-')
export const shiftDay = (day: string, delta: number) => {
  const d = calendarDate(day)
  d.setDate(d.getDate() + delta)
  return dateKey(d)
}
export const channels: Record<string, string> = { pos: 'Bán tại quầy', online: 'Online', delivery: 'Giao hàng' }

export function aggregate(rows: RevenueBucket[], key: (row: RevenueBucket) => string) {
  const groups = new Map<string, { label: string; orders: number; revenue: number; discount: number; profit: number }>()
  for (const row of rows) {
    const label = key(row)
    const entry = groups.get(label) ?? { label, orders: 0, revenue: 0, discount: 0, profit: 0 }
    entry.orders += row.orders
    entry.revenue += row.revenue
    entry.discount += row.discount
    entry.profit += row.profit
    groups.set(label, entry)
  }
  return [...groups.values()].sort((a, b) => a.label.localeCompare(b.label))
}

export function exportDaily(rows: ReturnType<typeof aggregate>, from: string, to: string) {
  // SpreadsheetML preserves numeric cells when the report is opened in Excel.
  const headers = ['Ngày', 'Đơn hàng thành công', 'Doanh thu thuần', 'Giảm giá khi bán', 'Lợi nhuận gộp']
  const data = [headers, ...rows.map((r) => [dateLabel(r.label), r.orders, r.revenue, r.discount, r.profit])]
  const table = data
    .map((row) => '<Row>' + row.map((value) => '<Cell><Data ss:Type="' + (typeof value === 'number' ? 'Number' : 'String') + '">' + value + '</Data></Cell>').join('') + '</Row>')
    .join('')
  const xml =
    '<?xml version="1.0"?><?mso-application progid="Excel.Sheet"?><Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"><Worksheet ss:Name="Doanh thu"><Table>' +
    table +
    '</Table></Worksheet></Workbook>'
  const url = URL.createObjectURL(new Blob([xml], { type: 'application/xml' }))
  const link = document.createElement('a')
  link.href = url
  link.download = 'Doanh-thu-' + from + '_' + to + '.xml'
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
