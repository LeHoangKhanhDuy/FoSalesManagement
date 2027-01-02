import { usePlan } from '@/hooks/usePlan'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Monitor, QrCode, Upload } from 'lucide-react'
import { toast } from 'sonner'
import { RetryButton } from '@/components/common/RetryButton'
import { Button } from '@/components/ui/Button'
import { Field, inputClass } from '@/components/ui/FormField'
import { Modal } from '@/components/ui/Modal'
import { useQuery } from '@/hooks/useQuery'
import { errorMessage } from '@/lib/http'
import { IMAGE_ACCEPT, imageSrc, validateImageFile } from '@/lib/image'
import { uploadImage } from '@/lib/uploadImage'
import { BankSelect } from '@/modules/stores/components/BankSelect'
import { paymentService } from '@/modules/stores/services/payment.service'
import type { StoreSummary } from '@/modules/stores/services/storeAdministration.service'

interface Props {
  store: StoreSummary
  onClose: () => void
}

export function PaymentSettingsModal({ store, onClose }: Props) {
  const plan = usePlan()
  const { data, error, reload } = useQuery(paymentService.forStore, store.id)
  const [busy, setBusy] = useState(false)
  const [greeting, setGreeting] = useState<string>()
  const [file, setFile] = useState<File | null>()
  const [preview, setPreview] = useState('')
  const picker = useRef<HTMLInputElement>(null)
  const settings = data?.paymentSettings
  const message = greeting ?? settings?.greeting ?? ''
  const background = file === undefined ? imageSrc(settings?.background) : preview

  useEffect(() => {
    if (!file) return setPreview('')
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!data || busy) return
    const fields = new FormData(event.currentTarget)
    const text = (key: string) => String(fields.get(key) ?? '').trim()
    if (!text('bin')) return toast.error('Vui lòng chọn ngân hàng')
    if (!text('holder')) return toast.error('Nhập tên chủ tài khoản')
    setBusy(true)
    try {
      const result = await paymentService.save(store.id, {
        bin: text('bin'),
        account: text('account'),
        holder: text('holder'),
        greeting: message.trim(),
        background: file ? await uploadImage(file) : file === null ? '' : (settings?.background ?? ''),
      })
      if (result.sepayReady) toast.success('Đã lưu cấu hình thanh toán cho ' + store.name)
      else toast.info('Đã lưu tài khoản. Cần cấu hình webhook SePay trên máy chủ để bật QR.')
      onClose()
    } catch (e) {
      toast.error(errorMessage(e, 'Không lưu được cấu hình thanh toán'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal
      open
      title="Thanh toán QR và màn hình khách hàng"
      description={store.code + ' | ' + store.name}
      className="max-w-2xl"
      onClose={() => !busy && onClose()}
      footer={
        <>
          <Button variant="outline" disabled={busy} onClick={onClose}>
            Hủy
          </Button>
          <Button form="store-payment" type="submit" disabled={!data} loading={busy}>
            Lưu thay đổi
          </Button>
        </>
      }
    >
      {error ? (
        <div role="alert" className="flex items-center justify-between gap-3 text-sm text-rose-600">
          {error} <RetryButton onClick={reload} />
        </div>
      ) : !data ? (
        <p role="status" className="py-8 text-center text-sm text-slate-500">
          Đang tải cấu hình…
        </p>
      ) : (
        <form id="store-payment" onSubmit={save}>
          <fieldset disabled={busy} className="grid gap-4 sm:grid-cols-2">
            <h3 className="col-span-full flex items-center gap-2 font-semibold text-slate-900">
              <QrCode className="size-5 text-primary-600" /> Tài khoản nhận tiền | SePay Free
            </h3>
            <div className="col-span-full rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
              <p className="font-semibold">{data.sepayReady ? 'Đã cấu hình nhận tiền tự động' : 'Cần cấu hình webhook SePay trên máy chủ để nhận tiền tự động'}</p>
              <p className="mt-1 select-all break-all">ID cửa hàng | {store.id}</p>
            </div>
            <BankSelect initial={settings?.bin} />
            <Field label="Số tài khoản" required>
              <input
                aria-label="Số tài khoản"
                className={inputClass()}
                name="account"
                required
                inputMode="numeric"
                pattern="[0-9]{4,19}"
                maxLength={19}
                defaultValue={settings?.account}
              />
            </Field>
            <Field label="Chủ tài khoản" required className="col-span-full">
              <input aria-label="Chủ tài khoản" className={inputClass()} name="holder" required maxLength={80} defaultValue={settings?.holder} />
            </Field>
            <p className="col-span-full text-xs text-slate-500">Chuyển khoản và ví hỗ trợ VietQR dùng chung tài khoản này. Hãy quét thử để kiểm tra tên người nhận.</p>
            {plan.allows('display') && (
              <>
                <h3 className="col-span-full flex items-center gap-2 border-t border-slate-100 pt-4 font-semibold text-slate-900">
                  <Monitor className="size-5 text-primary-600" /> Màn hình khách hàng
                </h3>
                <div className="space-y-3">
                  <Field label="Lời chào">
                    <input
                      aria-label="Lời chào"
                      className={inputClass()}
                      maxLength={100}
                      value={message}
                      placeholder="Xin chào quý khách!"
                      onChange={(e) => setGreeting(e.target.value)}
                    />
                  </Field>
                  <input
                    ref={picker}
                    type="file"
                    hidden
                    accept={IMAGE_ACCEPT.join(',')}
                    onChange={(e) => {
                      const image = e.target.files?.[0]
                      e.target.value = ''
                      if (!image) return
                      const issue = validateImageFile(image)
                      if (issue) return toast.error(issue)
                      setFile(image)
                    }}
                  />
                  <div className="flex flex-wrap gap-2">
                    <Button type="button" size="sm" variant="outline" leftIcon={<Upload className="size-4" />} onClick={() => picker.current?.click()}>
                      {background ? 'Thay ảnh nền' : 'Tải ảnh nền'}
                    </Button>
                    {background && (
                      <Button type="button" size="sm" variant="danger" onClick={() => setFile(null)}>
                        Xóa ảnh
                      </Button>
                    )}
                  </div>
                  <p className="text-xs text-slate-500">PNG, JPG, WebP hoặc GIF | Tối đa 5 MB</p>
                </div>
                <div className="relative isolate flex aspect-video flex-col items-center justify-center gap-2 overflow-hidden rounded-lg bg-linear-to-br from-primary-600 to-primary-800 p-4 text-center text-white">
                  {background && <img src={background} alt="" className="absolute inset-0 -z-10 size-full object-cover brightness-50" />}
                  <strong className="line-clamp-2 break-all">{store.name}</strong>
                  <p className="line-clamp-3 text-sm break-words">{message || 'Xin chào quý khách!'}</p>
                </div>
              </>
            )}
          </fieldset>
        </form>
      )}
    </Modal>
  )
}
