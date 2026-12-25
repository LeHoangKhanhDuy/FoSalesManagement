import { useState } from 'react'
import { Save } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card, CardHeader } from '@/components/ui/Card'
import { Field, inputClass, NumberInput } from '@/components/ui/FormField'
import type { DeliveryPageState } from '@/modules/delivery/hooks/useDeliveryPage'

export function DeliverySettings({ page }: { page: DeliveryPageState }) {
  const setup = page.settings.data
  const [price, setPrice] = useState(setup?.rate?.price ?? 0)
  const [free, setFree] = useState(String((setup?.rate?.freeMeters ?? 0) / 1000).replace('.', ','))
  const freeMeters = Math.round(Number(free.replace(',', '.')) * 1000)
  return (
    <Card className="max-w-3xl">
      <CardHeader title="Phí giao hàng theo cửa hàng" description={setup?.store.name + ' | ' + (setup?.store.address || 'Chưa có địa chỉ')} />
      <form
        className="grid gap-4 p-5 sm:grid-cols-2"
        onSubmit={async (e) => {
          e.preventDefault()
          if (await page.saveRate({ freeMeters, price })) page.setTab('create')
        }}
      >
        <Field label="Đơn giá mỗi km" required error={price > 1000000 ? 'Tối đa 1.000.000đ/km' : undefined}>
          <NumberInput value={price} onChange={setPrice} suffix="đ/km" />
        </Field>
        <Field label="Quãng đường miễn phí đầu tiên (km)" required>
          <input
            aria-label="Số km miễn phí"
            className={inputClass()}
            required
            type="text"
            inputMode="decimal"
            pattern="[0-9]{1,4}([.,][0-9]{1,3})?"
            value={free}
            onChange={(e) => setFree(e.target.value.replace('.', ','))}
          />
        </Field>
        <p className="text-sm text-slate-500 sm:col-span-2">
          Sau khi trừ quãng đường miễn phí, chỉ tính phí theo số km tròn, bỏ qua phần lẻ.
          Đơn đã giao tài xế giữ nguyên phí.
        </p>
        <div>
          <Button type="submit" loading={page.saving} disabled={price > 1000000 || freeMeters > 1000000} leftIcon={<Save className="size-4" />}>
            Lưu thay đổi
          </Button>
        </div>
      </form>
    </Card>
  )
}
