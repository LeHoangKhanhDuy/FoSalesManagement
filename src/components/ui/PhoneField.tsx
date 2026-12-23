import { useState } from 'react'
import { Field, inputClass } from '@/components/ui/FormField'

const message = 'Số điện thoại phải gồm 10 chữ số và bắt đầu bằng 0.'

export function PhoneField({ defaultValue }: { defaultValue?: string }) {
  const [error, setError] = useState('')

  return (
    <Field label="Số điện thoại" required error={error}>
      <input
        name="phone"
        type="tel"
        inputMode="numeric"
        autoComplete="tel-national"
        required
        maxLength={10}
        pattern="0[0-9]{9}"
        defaultValue={defaultValue}
        className={inputClass(error)}
        aria-label="Số điện thoại"
        aria-invalid={!!error}
        onInput={({ currentTarget }) => {
          currentTarget.value = currentTarget.value.replace(/\D/g, '').slice(0, 10)
          setError('')
        }}
        onPaste={event => {
          event.preventDefault()
          const input = event.currentTarget
          const selected = (input.selectionEnd ?? 0) - (input.selectionStart ?? 0)
          const remaining = input.maxLength - input.value.length + selected
          const digits = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, remaining)
          if (!digits) return
          input.setRangeText(digits, input.selectionStart ?? 0, input.selectionEnd ?? 0, 'end')
          setError(input.validity.valid ? '' : message)
        }}
        onBlur={({ currentTarget }) => setError(currentTarget.validity.valid ? '' : message)}
        onInvalid={event => {
          event.preventDefault()
          setError(message)
          event.currentTarget.focus()
        }}
      />
    </Field>
  )
}
