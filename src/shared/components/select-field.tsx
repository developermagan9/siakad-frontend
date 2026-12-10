import type { ReactNode } from 'react'
import type { Control, FieldPath, FieldValues } from 'react-hook-form'
import { FormField } from '@/shared/components/form-field'
import { SelectInput } from '@/shared/components/select-input'
import type { Option } from '@/shared/components/types'

/**
 * Dropdown pilihan tunggal yang terhubung ke react-hook-form (nilai field berupa string; '' = kosong).
 *
 *   <SelectField control={form.control} name="status" label="Status" allLabel="Semua status"
 *     options={[{ value: 'ACTIVE', label: 'Aktif' }]} />
 */
export function SelectField<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
  TTransformed = TFieldValues,
>({
  control,
  name,
  label,
  description,
  options,
  placeholder,
  allLabel,
  disabled,
}: {
  control: Control<TFieldValues, unknown, TTransformed>
  name: TName
  label?: ReactNode
  description?: ReactNode
  options: Option[]
  placeholder?: string
  allLabel?: string
  disabled?: boolean
}) {
  return (
    <FormField
      control={control}
      name={name}
      label={label}
      description={description}
      render={({ field, fieldState }) => (
        <SelectInput
          id={field.id}
          name={field.name}
          value={(field.value as string | undefined) ?? ''}
          onChange={field.onChange}
          onBlur={field.onBlur}
          options={options}
          placeholder={placeholder}
          allLabel={allLabel}
          disabled={disabled || field.disabled}
          invalid={fieldState.invalid}
        />
      )}
    />
  )
}
