import { useId } from 'react'
import type { Option } from '@/shared/components/types'
import { cn } from '@/shared/lib/utils'
import { Checkbox } from '@/shared/ui/checkbox'

export type CheckboxGroupProps = {
  value: string[]
  onChange: (value: string[]) => void
  options: Option[]
  /** `card`: tiap pilihan dalam kotak berbingkai; `list`: baris sederhana. */
  variant?: 'card' | 'list'
  disabled?: boolean
  invalid?: boolean
  /** Tampilkan `value` dengan huruf monospace di depan label (mis. kode izin). */
  showValue?: boolean
  className?: string
}

/**
 * Daftar centang pilihan banyak (controlled). Pilihan dengan `group` yang sama dikelompokkan dalam
 * fieldset berjudul. Pilihan `disabled` tetap tampil beserta `disabledReason`.
 *
 *   <CheckboxGroup value={roleIds} onChange={setRoleIds} variant="card"
 *     options={roles.map((r) => ({ value: r.id, label: r.name, description: r.description }))} />
 */
export function CheckboxGroup({
  value,
  onChange,
  options,
  variant = 'list',
  disabled,
  invalid,
  showValue,
  className,
}: CheckboxGroupProps) {
  const baseId = useId()
  const toggle = (v: string, on: boolean) =>
    onChange(on ? [...value, v] : value.filter((x) => x !== v))

  const renderOption = (o: Option) => {
    const id = `${baseId}-${o.value}`
    return (
      <li key={o.value}>
        <label
          htmlFor={id}
          className={cn(
            'flex cursor-pointer items-start gap-3 has-[button:disabled]:cursor-not-allowed has-[button:disabled]:opacity-60',
            variant === 'card' &&
              'rounded-lg border p-3 has-data-[state=checked]:border-primary/50 has-data-[state=checked]:bg-brand-soft/40',
          )}
        >
          <Checkbox
            id={id}
            checked={value.includes(o.value)}
            disabled={disabled || o.disabled}
            aria-invalid={invalid || undefined}
            onCheckedChange={(on) => toggle(o.value, on === true)}
            className="mt-0.5"
          />
          <span className="grid gap-0.5">
            {showValue && <span className="font-mono text-xs">{o.value}</span>}
            <span className="text-sm font-medium">{o.label}</span>
            {o.description && (
              <span className="text-xs text-muted-foreground">{o.description}</span>
            )}
            {o.disabled && o.disabledReason && (
              <span className="text-xs text-muted-foreground">{o.disabledReason}</span>
            )}
          </span>
        </label>
      </li>
    )
  }

  const groups = [...new Set(options.map((o) => o.group).filter(Boolean))] as string[]
  if (groups.length === 0) {
    return <ul className={cn('grid gap-2', className)}>{options.map(renderOption)}</ul>
  }
  return (
    <div className={cn('space-y-3', className)}>
      {groups.map((group) => (
        <fieldset key={group} className="rounded-lg border p-3">
          <legend className="px-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            {group}
          </legend>
          <ul className="grid gap-2">
            {options.filter((o) => o.group === group).map(renderOption)}
          </ul>
        </fieldset>
      ))}
    </div>
  )
}
