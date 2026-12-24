import { formatNumber, parseNumber } from '@/lib/format'
import { Button } from '@/components/ui/Button'
import { Field, inputClass } from '@/components/ui/FormField'
import { useStoreSettings } from '@/modules/stores/hooks/useStoreSettings'

export default function StoreSettingsPage() {
  const { store, error, reload, canEdit, canEditCode, saving, revision, submit } = useStoreSettings()
  if (error) return <div role="alert">{error} <Button variant="outline" onClick={reload}>Thử lại</Button></div>
  if (!store) return <p role="status">Đang tải thông tin cửa hàng…</p>
  return (
    <section className="max-w-3xl">
      <h1 className="mb-4 text-[22px] font-bold text-slate-900">Cài đặt cửa hàng</h1>
      <form key={revision} onSubmit={submit} className="rounded-xl bg-white p-5">
        <fieldset disabled={!canEditCode || saving} className="grid gap-4 sm:grid-cols-2">
          <Field label="Mã cửa hàng" required><input className={inputClass()} name="code" defaultValue={store.code} required /></Field>
          <fieldset disabled={!canEdit} className="contents">
            <Field label="Tên cửa hàng" required><input className={inputClass()} name="name" defaultValue={store.name} required minLength={2} maxLength={150} /></Field>
            {([
              ['branchName', 'Tên chi nhánh', 100], ['address', 'Địa chỉ', 255],
              ['phone', 'Số điện thoại', 24], ['taxCode', 'Mã số thuế', 24],
            ] as const).map(([key, label, max]) => (
              <Field key={key} label={label}><input className={inputClass()} name={key} defaultValue={store[key] ?? ''} maxLength={max} /></Field>
            ))}
            <Field label="Lời nhắn cuối hóa đơn" className="sm:col-span-2"><input className={inputClass()} name="receiptFooter" defaultValue={store.receiptFooter ?? ''} maxLength={255} /></Field>
            <Field label="Mức tiền giữ trong két" className="sm:col-span-2">
              <div className="relative">
                <input
                  className={inputClass() + ' pr-10 tabular-nums'}
                  aria-label="Mức tiền giữ trong két"
                  inputMode="numeric"
                  name="cashFloat"
                  defaultValue={store.cashFloat == null ? '' : formatNumber(store.cashFloat)}
                  placeholder="Ví dụ 500.000"
                  onChange={({ currentTarget: field }) => {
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
                  }}
                />
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-slate-500">₫</span>
              </div>
              <span className="mt-1 block text-xs text-slate-500">Áp dụng cho mọi ca mở sau khi lưu. Nhập 0 nếu bàn giao toàn bộ tiền mặt. Để trống sẽ tạm ngừng mở ca mới.</span>
            </Field>
            <Field label="Số ngày cho phép trả hàng"><input className={inputClass()} type="number" name="returnDays" defaultValue={store.returnDays} min={0} max={365} step={1} required /></Field>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="accent-primary-600" name="allowNegativeStock" defaultChecked={store.allowNegativeStock} />Cho phép bán âm kho</label>
          </fieldset>
        </fieldset>
        {canEditCode && <Button className="mt-5" type="submit" loading={saving}>Lưu thay đổi</Button>}
      </form>
    </section>
  )
}
