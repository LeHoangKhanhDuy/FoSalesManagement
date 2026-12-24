import { useState } from 'react'
import { Field, inputClass } from '@/components/ui/FormField'

const fields = {
  name: { label: 'Tên cửa hàng', maxLength: 150 },
  code: { label: 'Mã cửa hàng', maxLength: 64 },
  address: { label: 'Địa chỉ', maxLength: 255 },
  username: { label: 'Tên đăng nhập', maxLength: 64 },
  password: { label: 'Mật khẩu', maxLength: 128 },
}

interface Props {
  name: keyof typeof fields
  defaultValue?: string | null
}

export function StoreField({ name, defaultValue }: Props) {
  const [error, setError] = useState('')
  const { label, maxLength } = fields[name]
  const secret = name === 'password'

  function validate(input: HTMLInputElement) {
    if (!input.value.trim()) setError('Vui lòng nhập ' + label.toLowerCase())
    else if (input.validity.tooLong) setError(label + ' tối đa ' + maxLength + ' ký tự')
    else if (!input.validity.valid) setError('Tên cửa hàng phải có ít nhất 2 ký tự')
    else setError('')
  }

  return (
    <Field label={label} required error={error}>
      <input
        name={name}
        type={secret ? 'password' : 'text'}
        autoComplete={secret ? 'new-password' : 'off'}
        defaultValue={defaultValue ?? ''}
        required
        maxLength={maxLength}
        pattern={name === 'name' ? '.*\\S.*\\S.*' : '.*\\S.*'}
        aria-label={label}
        aria-invalid={!!error}
        className={inputClass(error)}
        onBlur={event => validate(event.currentTarget)}
        onInput={event => error && validate(event.currentTarget)}
        onInvalid={event => {
          event.preventDefault()
          validate(event.currentTarget)
          if (event.currentTarget.form?.querySelector(':invalid') === event.currentTarget) event.currentTarget.focus()
        }}
      />
    </Field>
  )
}
