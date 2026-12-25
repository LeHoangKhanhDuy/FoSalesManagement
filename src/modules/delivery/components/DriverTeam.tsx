import { useState } from 'react'
import { Bike, Pencil, Plus, Search } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { Field, inputClass } from '@/components/ui/FormField'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { PhoneField } from '@/components/ui/PhoneField'
import { Switch } from '@/components/ui/Switch'
import { removeAccents } from '@/lib/format'
import type { DeliveryPageState } from '@/modules/delivery/hooks/useDeliveryPage'
import type { Driver } from '@/modules/delivery/types/delivery.types'

export function DriverTeam({ page }: { page: DeliveryPageState }) {
  const [edit, setEdit] = useState<Driver | null | undefined>()
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(true)
  const drivers = page.team.data?.filter((d) => removeAccents([d.name, d.phone, d.plate].join(' ').toLowerCase()).includes(removeAccents(query.trim().toLowerCase()))) ?? []
  return (
    <Card>
      <div className="flex flex-wrap gap-3 p-4">
        <Input
          wrapperClassName="min-w-60 flex-1"
          leftIcon={<Search />}
          placeholder="Tìm tài xế, số điện thoại, biển số..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <Button
          leftIcon={<Plus className="size-4" />}
          onClick={() => {
            setActive(true)
            setEdit(null)
          }}
        >
          Thêm tài xế
        </Button>
      </div>
      {drivers.length ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-2xl text-left text-sm">
            <thead className="bg-slate-50 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
              <tr>
                {['Tài xế', 'Số điện thoại', 'Biển số', 'Đơn đang xử lý', 'Trạng thái', 'Thao tác'].map((s) => (
                  <th key={s} className="px-4 py-3">
                    {s}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {drivers.map((d) => (
                <tr key={d.id} className="hover:bg-slate-50/80">
                  <td className="px-4 py-3 font-semibold">{d.name}</td>
                  <td className="px-4">{d.phone}</td>
                  <td className="px-4">{d.plate || '—'}</td>
                  <td className="px-4">{d._count.deliveries}</td>
                  <td className="px-4">
                    <Badge dot tone={!d.active ? 'neutral' : d._count.deliveries ? 'info' : 'success'}>
                      {!d.active ? 'Tạm ngưng' : d._count.deliveries ? 'Đang có đơn' : 'Sẵn sàng'}
                    </Badge>
                  </td>
                  <td className="px-4">
                    <Button
                      size="icon-sm"
                      variant="ghost"
                      aria-label="Sửa tài xế"
                      onClick={() => {
                        setActive(d.active)
                        setEdit(d)
                      }}
                    >
                      <Pencil className="size-4" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState icon={<Bike />} title={query ? 'Không tìm thấy tài xế' : 'Chưa có tài xế'} />
      )}
      <Modal open={edit !== undefined} onClose={() => !page.saving && setEdit(undefined)} title={edit ? 'Chỉnh sửa tài xế' : 'Thêm tài xế'}>
        <form
          key={edit?.id ?? 'new'}
          className="space-y-4"
          onSubmit={async (e) => {
            e.preventDefault()
            const data = new FormData(e.currentTarget)
            if (await page.saveDriver({ name: String(data.get('name')).trim(), phone: String(data.get('phone')), plate: String(data.get('plate')).trim(), active }, edit?.id))
              setEdit(undefined)
          }}
        >
          <Field label="Họ và tên" required>
            <input className={inputClass()} name="name" placeholder="Tên tài xế" required maxLength={100} defaultValue={edit?.name} />
          </Field>
          <PhoneField defaultValue={edit?.phone} />
          <Field label="Biển số xe">
            <input className={inputClass()} name="plate" placeholder="Nhập biển số" maxLength={24} defaultValue={edit?.plate} />
          </Field>
          <div className="flex items-center justify-between text-sm">
            Cho phép nhận đơn
            <Switch label="Cho phép nhận đơn" checked={active} onChange={setActive} />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" disabled={page.saving} onClick={() => setEdit(undefined)}>
              Hủy
            </Button>
            <Button type="submit" loading={page.saving}>
              Lưu tài xế
            </Button>
          </div>
        </form>
      </Modal>
    </Card>
  )
}
