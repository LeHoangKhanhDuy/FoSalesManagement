import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { Dropdown, DropdownItem } from '@/components/ui/Dropdown'
import { Field, inputClass } from '@/components/ui/FormField'

export function ChoiceField({ label, name, initial, options, disabled, placeholder, onChange }: {
  label: string
  name: string
  initial: string
  disabled?: boolean
  placeholder?: string
  onChange?: (value: string) => void
  options: { value: string; label: string }[]
}) {
  const [value, setValue] = useState(initial)
  function choose(next: string) {
    setValue(next)
    onChange?.(next)
  }

  return (
    <Field label={label} required>
      <input type="hidden" name={name} value={value} />
      <Dropdown disabled={disabled} align="start" trigger={
        <button type="button" aria-label={label} className={inputClass() + ' flex cursor-pointer items-center justify-between gap-2 text-left disabled:cursor-not-allowed disabled:opacity-60'}>
          <span className="truncate">{options.find(option => option.value === value)?.label ?? placeholder ?? label}</span>
          <ChevronDown className="size-4 shrink-0 text-slate-400" />
        </button>
      }>
        <div className="scrollbar-none grid max-h-[min(25rem,calc(100dvh-6rem))] auto-rows-[2.5rem] overflow-y-auto overscroll-contain">
          {options.map(option => <DropdownItem key={option.value} label={option.label} active={option.value === value} onClick={() => choose(option.value)} />)}
        </div>
      </Dropdown>
    </Field>
  )
}
