import type { ReactNode } from 'react'
import type { Control, FieldPath, FieldValues } from 'react-hook-form'
import { FormField } from '@/shared/components/form-field'
import { PasswordInput } from '@/shared/components/password-input'

/**
 * Field kata sandi (dengan tombol tampilkan/sembunyikan) yang terhubung ke react-hook-form.
 *
 *   <PasswordField control={form.control} name="password" label="Kata sandi" autoComplete="current-password" />
 */
export function PasswordField<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
  TTransformed = TFieldValues,
>({
  control,
  name,
  label,
  description,
  placeholder,
  autoComplete = 'current-password',
  autoFocus,
  disabled,
  className,
}: {
  control: Control<TFieldValues, unknown, TTransformed>
  name: TName
  label?: ReactNode
  description?: ReactNode
  placeholder?: string
  autoComplete?: 'current-password' | 'new-password'
  autoFocus?: boolean
  disabled?: boolean
  className?: string
}) {
  return (
    <FormField
      control={control}
      name={name}
      label={label}
      description={description}
      render={({ field }) => (
        <PasswordInput
          {...field}
          value={(field.value as string | undefined) ?? ''}
          placeholder={placeholder}
          autoComplete={autoComplete}
          autoFocus={autoFocus}
          disabled={disabled || field.disabled}
          className={className}
        />
      )}
    />
  )
}
