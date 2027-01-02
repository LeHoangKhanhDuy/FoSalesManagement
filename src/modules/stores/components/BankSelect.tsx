import { useState } from 'react'
import { Check, ChevronDown, Landmark, Search } from 'lucide-react'
import { RetryButton } from '@/components/common/RetryButton'
import { Dropdown, DropdownItem } from '@/components/ui/Dropdown'
import { Field, inputClass } from '@/components/ui/FormField'
import { useQuery } from '@/hooks/useQuery'
import { cn } from '@/lib/cn'
import { removeAccents } from '@/lib/format'
import { getBanks, type Bank } from '@/modules/stores/services/banks.service'

function BankLabel({ bank }: { bank: Bank }) {
  const [failed, setFailed] = useState(false)
  return (
    <span className="flex min-w-0 items-center gap-2">
      {failed || !bank.logo ? <Landmark className="size-5 shrink-0 text-slate-400" /> : (
        <img src={bank.logo} alt="" loading="lazy" className="size-6 shrink-0 object-contain" onError={() => setFailed(true)} />
      )}
      <span className="truncate">{bank.label}</span>
    </span>
  )
}

interface OptionsProps {
  banks: Bank[]
  value: string
  onChange: (bin: string) => void
}

function BankOptions({ banks, value, onChange }: OptionsProps) {
  const [search, setSearch] = useState('')
  const keyword = removeAccents(search.trim())
  const matches = banks.filter((bank) => bank.search.includes(keyword))

  return (
    <>
      <label className="m-1 mb-2 flex h-9 items-center gap-2 rounded-lg border border-slate-200 px-2 focus-within:border-primary-500">
        <Search className="size-4 text-slate-400" />
        <input
          data-menu-search
          type="search"
          aria-label="Tìm ngân hàng"
          placeholder="Tìm tên, viết tắt hoặc BIN"
          className="min-w-0 flex-1 text-sm outline-none"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Home' || event.key === 'End') event.stopPropagation()
          }}
        />
      </label>
      <div key={keyword} className="scrollbar-none max-h-[min(25rem,calc(100dvh-6rem))] overflow-y-auto overscroll-contain">
        {matches.map((bank) => (
          <DropdownItem
            key={bank.bin}
            className="my-0 h-10"
            active={bank.bin === value}
            label={<BankLabel bank={bank} />}
            shortcut={bank.bin === value ? <Check className="size-4" /> : bank.bin}
            onClick={() => onChange(bank.bin)}
          />
        ))}
        {!matches.length && <p className="p-3 text-center text-sm text-slate-500">Không tìm thấy ngân hàng</p>}
      </div>
    </>
  )
}

export function BankSelect({ initial }: { initial?: string }) {
  const [value, setValue] = useState(initial ?? '')
  const { data, loading, error, reload } = useQuery(getBanks, null, { errorText: 'Không tải được danh sách ngân hàng' })
  const selected = data?.find((bank) => bank.bin === value)
  const placeholder = value ? 'BIN ' + value : loading ? 'Đang tải ngân hàng…' : 'Chọn ngân hàng'

  return (
    <Field label="Ngân hàng" required hint={selected?.bin} error={error}>
      <input type="hidden" name="bin" value={selected?.bin ?? ''} />
      <Dropdown
        align="start"
        width={320}
        disabled={!data}
        trigger={
          <button
            type="button"
            aria-label="Ngân hàng"
            className={cn(inputClass(), 'flex cursor-pointer items-center justify-between gap-2 disabled:cursor-not-allowed', !value && 'text-slate-400')}
          >
            {selected ? <BankLabel key={value} bank={selected} /> : placeholder}
            <ChevronDown className="size-4 shrink-0 text-slate-400" />
          </button>
        }
      >
        <BankOptions banks={data ?? []} value={value} onChange={setValue} />
      </Dropdown>
      {error && <RetryButton onClick={reload} />}
      {data && value && !selected && <p className="mt-1 text-xs text-amber-700">BIN đã lưu không có trong danh sách SePay Free. Hãy chọn lại ngân hàng.</p>}
    </Field>
  )
}
