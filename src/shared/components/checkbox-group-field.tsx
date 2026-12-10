import type { ReactNode } from 'react'
import { Controller, type Control, type FieldPath, type FieldValues } from 'react-hook-form'
import { CheckboxGroup } from '@/shared/components/checkbox-group'
import type { Option } from '@/shared/components/types'
import { Skeleton } from '@/shared/ui/skeleton'
import { FieldDescription, FieldError, FieldLegend, FieldSet } from '@/shared/ui/field'

/**
 * Daftar centang yang terhubung ke react-hook-form (nilai field berupa string[]).
 *
 *   <CheckboxGroupField control={form.control} name="roleIds" label="Peran" variant="card"
 *     options={roleOptions} loading={roles.isPending} />
 */
export function CheckboxGroupField<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
  TTransformed = TFieldValues,
>({
  control,
  name,
  label,
  description,
  options,
  variant,
  showValue,
  loading,
  emptyText = 'Tidak ada pilihan.',
  disabled,
}: {
  control: Control<TFieldValues, unknown, TTransformed>
  name: TName
  label?: ReactNode
  description?: ReactNode
  options: Option[]
  variant?: 'card' | 'list'
  showValue?: boolean
  loading?: boolean
  emptyText?: string
  disabled?: boolean
}) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <FieldSet data-invalid={fieldState.invalid || undefined} className="gap-2">
          {label && <FieldLegend variant="label">{label}</FieldLegend>}
          {description && <FieldDescription>{description}</FieldDescription>}
          {loading ? (
            <div className="space-y-2">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : options.length === 0 ? (
            <p className="text-sm text-muted-foreground">{emptyText}</p>
          ) : (
            <CheckboxGroup
              value={(field.value as string[] | undefined) ?? []}
              onChange={field.onChange}
              options={options}
              variant={variant}
              showValue={showValue}
              disabled={disabled || field.disabled}
              invalid={fieldState.invalid}
            />
          )}
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </FieldSet>
      )}
    />
  )
}
