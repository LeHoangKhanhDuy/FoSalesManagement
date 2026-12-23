import { useEffect, useRef, useState } from 'react'
import { Building2, Upload } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Field } from '@/components/ui/FormField'
import { API_BASE_URL } from '@/lib/constants'
import { IMAGE_ACCEPT, validateImageFile } from '@/lib/image'
import type { Company } from '@/modules/platform/types/platform.types'

export function CompanyLogo({ company, size = 'small', file }: {
  company: Company
  size?: 'small' | 'large'
  file?: File | null
}) {
  const [preview, setPreview] = useState('')
  useEffect(() => {
    if (!file) return
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])
  const saved = company.logoVersion && new URL(
    '/api/platform/companies/' + company.id + '/logo?v=' + company.logoVersion,
    API_BASE_URL || window.location.origin,
  ).href
  const src = file === undefined ? saved : file && preview

  return (
    <span className={'grid shrink-0 place-items-center overflow-hidden rounded-lg border border-slate-100 bg-slate-50 ' +
      (size === 'small' ? 'size-10' : 'size-20')}>
      {src ? <img src={src} alt={'Logo ' + company.name} className="size-full object-contain" loading="lazy" />
        : <Building2 className="size-5 text-slate-400" />}
    </span>
  )
}

export function CompanyLogoField({ company, file, onChange, disabled }: {
  company: Company
  file?: File | null
  onChange: (file: File | null) => void
  disabled: boolean
}) {
  const input = useRef<HTMLInputElement>(null)
  const [error, setError] = useState('')
  const hasImage = file || (file === undefined && company.logoVersion)

  function choose(next?: File) {
    if (!next) return
    const message = validateImageFile(next, 5)
    setError(message ?? '')
    if (!message) onChange(next)
  }

  return (
    <Field label="Logo công ty" error={error}>
      <div className="flex items-center gap-3">
        <CompanyLogo company={company} file={file} size="large" />
        <div className="space-y-2">
          <input ref={input} hidden type="file" accept={IMAGE_ACCEPT.join(',')} onChange={event => {
            choose(event.target.files?.[0])
            event.target.value = ''
          }} />
          <div className="flex flex-wrap gap-2">
            <Button type="button" size="sm" variant="outline" disabled={disabled}
              leftIcon={<Upload className="size-4" />} onClick={() => input.current?.click()}>
              {hasImage ? 'Thay logo' : 'Tải logo'}
            </Button>
            {hasImage && <Button type="button" size="sm" variant="danger" disabled={disabled}
              onClick={() => { setError(''); onChange(null) }}>Xóa logo</Button>}
          </div>
          <p className="text-xs text-slate-500">PNG, JPG, WebP hoặc GIF · Tối đa 5 MB</p>
        </div>
      </div>
    </Field>
  )
}
