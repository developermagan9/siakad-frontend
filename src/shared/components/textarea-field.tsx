import type { ReactNode } from 'react'
import type { Control, FieldPath, FieldValues } from 'react-hook-form'
import { FormField } from '@/shared/components/form-field'
import { Textarea } from '@/shared/ui/textarea'

/**
 * Field teks banyak baris yang terhubung ke react-hook-form.
 *
 *   <TextareaField control={form.control} name="description" label="Deskripsi" rows={3} />
 */
export function TextareaField<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
  TTransformed = TFieldValues,
>({
  control,
  name,
  label,
  description,
  placeholder,
  rows = 3,
  maxLength,
  disabled,
}: {
  control: Control<TFieldValues, unknown, TTransformed>
  name: TName
  label?: ReactNode
  description?: ReactNode
  placeholder?: string
  rows?: number
  maxLength?: number
  disabled?: boolean
}) {
  return (
    <FormField
      control={control}
      name={name}
      label={label}
      description={description}
      render={({ field }) => (
        <Textarea
          {...field}
          value={(field.value as string | undefined) ?? ''}
          placeholder={placeholder}
          rows={rows}
          maxLength={maxLength}
          disabled={disabled || field.disabled}
        />
      )}
    />
  )
}
