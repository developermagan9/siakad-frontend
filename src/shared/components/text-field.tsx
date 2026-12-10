import type { LucideIcon } from 'lucide-react'
import type { HTMLInputTypeAttribute, ReactNode } from 'react'
import type { Control, FieldPath, FieldValues } from 'react-hook-form'
import { FormField } from '@/shared/components/form-field'
import { Input } from '@/shared/ui/input'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/shared/ui/input-group'

export type TextFieldProps<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
  TTransformed,
> = {
  control: Control<TFieldValues, unknown, TTransformed>
  name: TName
  label?: ReactNode
  description?: ReactNode
  placeholder?: string
  type?: HTMLInputTypeAttribute
  autoComplete?: string
  autoFocus?: boolean
  disabled?: boolean
  readOnly?: boolean
  maxLength?: number
  inputMode?: 'text' | 'email' | 'numeric' | 'tel' | 'search' | 'url'
  /** Ikon di kiri input (mis. Search). */
  icon?: LucideIcon
  /** Ubah teks saat diketik, mis. `(v) => v.toUpperCase()`. */
  transform?: (value: string) => string
  /** Kelas untuk elemen input. */
  className?: string
}

/**
 * Field teks satu baris yang terhubung ke react-hook-form: label, input, deskripsi, dan error.
 *
 *   <TextField control={form.control} name="fullName" label="Nama lengkap" />
 *   <TextField control={form.control} name="q" label="Kata kunci" icon={Search} type="search" />
 */
export function TextField<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
  TTransformed = TFieldValues,
>({
  control,
  name,
  label,
  description,
  icon: Icon,
  transform,
  className,
  ...inputProps
}: TextFieldProps<TFieldValues, TName, TTransformed>) {
  return (
    <FormField
      control={control}
      name={name}
      label={label}
      description={description}
      render={({ field }) => {
        const props = {
          ...inputProps,
          id: field.id,
          name: field.name,
          ref: field.ref,
          value: (field.value as string | undefined) ?? '',
          onBlur: field.onBlur,
          onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
            field.onChange(transform ? transform(e.target.value) : e.target.value),
          'aria-invalid': field['aria-invalid'],
          disabled: inputProps.disabled || field.disabled,
          className,
        }
        if (!Icon) return <Input {...props} />
        return (
          <InputGroup>
            <InputGroupAddon>
              <Icon />
            </InputGroupAddon>
            <InputGroupInput {...props} />
          </InputGroup>
        )
      }}
    />
  )
}
