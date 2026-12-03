import { useRef } from 'react'
import { ImagePlus, X } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { API_BASE_URL } from '@/lib/constants'

export function DamagePhoto({ url, name }: { url: string; name: string }) {
  const src = new URL(url, API_BASE_URL || window.location.origin).href
  return (
    <a href={src} target="_blank" rel="noreferrer">
      <img src={src} alt={`Ảnh hàng lỗi · ${name}`} className="size-9 rounded-md border border-slate-200 object-cover" />
    </a>
  )
}

interface Props {
  name: string
  url?: string
  uploading: boolean
  onUpload: (file: File) => void
  onRemove: () => void
}

export function DamagePhotoField({ name, url, uploading, onUpload, onRemove }: Props) {
  const input = useRef<HTMLInputElement>(null)
  return (
    <div>
      <p className="text-xs font-semibold text-slate-600">Ảnh hàng lỗi</p>
      <div className="mt-1 flex items-center gap-2">
        {url && <DamagePhoto url={url} name={name} />}
        <input type="file" hidden ref={input} accept="image/jpeg,image/png,image/webp,image/gif" onChange={(event) => {
          const file = event.currentTarget.files?.[0]
          event.currentTarget.value = ''
          if (file) onUpload(file)
        }} />
        <Button type="button" variant="outline" size="sm" className="h-9" loading={uploading} onClick={() => input.current?.click()} leftIcon={<ImagePlus className="size-4" />}>
          {uploading ? 'Đang tải ảnh…' : url ? 'Đổi ảnh' : 'Thêm ảnh'}
        </Button>
        {url && <Button type="button" variant="ghost" size="icon-sm" aria-label={`Gỡ ảnh lỗi ${name}`} onClick={onRemove}><X className="size-4" /></Button>}
      </div>
    </div>
  )
}
