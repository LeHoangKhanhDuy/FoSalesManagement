import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Button } from '@/components/ui/Button'
import { Field, inputClass } from '@/components/ui/FormField'
import { Switch } from '@/components/ui/Switch'
import { cn } from '@/lib/cn'
import { formatNumber, parseNumber } from '@/lib/format'
import type { CurrentStore } from '@/modules/stores/services/stores.service'

interface StoreSettingsFormProps {
  store: CurrentStore
  canEdit: boolean
  canEditCode: boolean
  saving: boolean
  submit: (event: FormEvent<HTMLFormElement>) => void
  reset: () => void
}

const fields = [
  ['code', 'Mã cửa hàng'],
  ['name', 'Tên cửa hàng', 150],
  ['branchName', 'Tên chi nhánh', 100],
  ['address', 'Địa chỉ', 255],
  ['phone', 'Số điện thoại', 24],
  ['taxCode', 'Mã số thuế', 24],
  ['receiptFooter', 'Lời nhắn cuối hóa đơn', 255],
] as const

function formatCashFloat({ currentTarget: field }: ChangeEvent<HTMLInputElement>) {
  const right = field.value.slice(field.selectionStart ?? field.value.length).replace(/\D/g, '').length
  const digits = field.value.replace(/\D/g, '')
  if (digits.length > 15) {
    field.setCustomValidity('Mức tiền giữ trong két tối đa 2.147.483.647 ₫')
    return
  }
  field.setCustomValidity('')
  field.value = digits ? formatNumber(parseNumber(digits)) : ''
  const caret = Math.max(0, field.value.length - right - Math.floor(right / 3))
  field.setSelectionRange(caret, caret)
}

export function StoreSettingsForm({ store, canEdit, canEditCode, saving, submit, reset }: StoreSettingsFormProps) {
  const [allowNegativeStock, setAllowNegativeStock] = useState(store.allowNegativeStock)

  return (
    <form onSubmit={submit} className="p-5 pt-4">
      <fieldset disabled={saving} className="grid min-w-0 gap-4 sm:grid-cols-2 [&_input:disabled]:cursor-not-allowed [&_input:disabled]:text-slate-500">
        {fields.map(([key, label, maxLength]) => {
          const required = key === 'code' || key === 'name'
          return (
            <Field key={key} label={label} required={required} className={key === 'receiptFooter' ? 'sm:col-span-2' : undefined}>
              <input
                name={key}
                aria-label={label}
                className={inputClass()}
                type={key === 'phone' ? 'tel' : 'text'}
                placeholder={'Nhập ' + label.toLowerCase() + '…'}
                defaultValue={store[key] ?? ''}
                required={required}
                minLength={key === 'name' ? 2 : undefined}
                maxLength={maxLength}
                disabled={key === 'code' ? !canEditCode : !canEdit}
              />
            </Field>
          )
        })}
        <Field label="Mức tiền giữ trong két" className="sm:col-span-2">
          <div className="relative">
            <input
              name="cashFloat"
              aria-label="Mức tiền giữ trong két"
              aria-describedby="cash-float-hint"
              inputMode="numeric"
              className={cn(inputClass(), 'pr-10 text-right font-semibold tabular-nums')}
              defaultValue={store.cashFloat == null ? '' : formatNumber(store.cashFloat)}
              placeholder="Ví dụ 500.000"
              onChange={formatCashFloat}
              disabled={!canEdit}
            />
            <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-sm text-slate-500">đ</span>
          </div>
          <p id="cash-float-hint" className="mt-1 block text-xs text-slate-500">
            Áp dụng cho mọi ca mở sau khi lưu. Nhập 0 nếu bàn giao toàn bộ tiền mặt. Để trống sẽ tạm ngừng mở ca mới.
          </p>
        </Field>
        <Field label="Số ngày cho phép trả hàng">
          <input type="number" name="returnDays" aria-label="Số ngày cho phép trả hàng" className={inputClass()}
            defaultValue={store.returnDays} min={0} max={365} step={1} required disabled={!canEdit} />
        </Field>
        <Field label="Thuế suất VAT" required>
          <div className="relative">
            <input
              name="vatRate"
              aria-label="Thuế suất VAT"
              aria-describedby="vat-hint"
              inputMode="decimal"
              className={cn(inputClass(), 'pr-9')}
              defaultValue={store.vatRate.toLocaleString('vi-VN')}
              required
              disabled={!canEdit}
            />
            <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-sm text-slate-500">%</span>
          </div>
          <p id="vat-hint" className="mt-1 text-xs text-slate-500">Chỉ áp dụng cho đơn tạo sau khi lưu.</p>
        </Field>
        <label className="flex items-center gap-2 text-sm text-slate-700 sm:col-span-2">
          <Switch checked={allowNegativeStock} onChange={setAllowNegativeStock} disabled={!canEdit || saving} label="Cho phép bán âm kho" />
          Cho phép bán âm kho
        </label>
        {allowNegativeStock && <input type="hidden" name="allowNegativeStock" value="on" />}
      </fieldset>
      {canEditCode && (
        <div className="mt-5 flex justify-end gap-2">
          <Button type="button" variant="outline" disabled={saving} onClick={reset}>Đặt lại</Button>
          <Button type="submit" loading={saving}>Lưu thay đổi</Button>
        </div>
      )}
    </form>
  )
}
