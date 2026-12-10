import type { Option } from '@/shared/components/types'
import { cn } from '@/shared/lib/utils'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'

/** Nilai internal untuk pilihan "Semua" (Radix Select tidak menerima value kosong pada item). */
const ALL = '__all__'

export type SelectInputProps = {
  value: string
  onChange: (value: string) => void
  options: Option[]
  /** Teks saat belum memilih. */
  placeholder?: string
  /** Bila diisi, ada pilihan teratas bernilai '' (mis. "Semua status") untuk filter. */
  allLabel?: string
  id?: string
  name?: string
  disabled?: boolean
  invalid?: boolean
  onBlur?: () => void
  className?: string
  'aria-label'?: string
}

/**
 * Dropdown pilihan tunggal (controlled). Nilai kosong '' berarti belum memilih / "Semua".
 *
 *   <SelectInput value={status} onChange={setStatus} allLabel="Semua status"
 *     options={[{ value: 'ACTIVE', label: 'Aktif' }, { value: 'DISABLED', label: 'Nonaktif' }]} />
 */
export function SelectInput({
  value,
  onChange,
  options,
  placeholder = 'Pilih…',
  allLabel,
  id,
  name,
  disabled,
  invalid,
  onBlur,
  className,
  'aria-label': ariaLabel,
}: SelectInputProps) {
  const current = value === '' ? (allLabel ? ALL : '') : value
  return (
    <Select
      value={current}
      name={name}
      disabled={disabled}
      onValueChange={(v) => onChange(v === ALL ? '' : v)}
    >
      <SelectTrigger
        id={id}
        aria-invalid={invalid || undefined}
        aria-label={ariaLabel}
        onBlur={onBlur}
        className={cn('w-full', className)}
      >
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {allLabel && <SelectItem value={ALL}>{allLabel}</SelectItem>}
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value} disabled={o.disabled}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
