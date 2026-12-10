import { useId, type ReactElement, type ReactNode } from 'react'
import {
  Controller,
  type Control,
  type ControllerFieldState,
  type ControllerRenderProps,
  type FieldPath,
  type FieldValues,
} from 'react-hook-form'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/shared/ui/field'

type FormFieldProps<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
  TTransformed,
> = {
  control: Control<TFieldValues, unknown, TTransformed>
  name: TName
  label?: ReactNode
  description?: ReactNode
  orientation?: 'vertical' | 'horizontal'
  render: (props: {
    field: ControllerRenderProps<TFieldValues, TName> & { id: string; 'aria-invalid': boolean }
    fieldState: ControllerFieldState
  }) => ReactElement
}

/**
 * Satu field form: label, input, deskripsi, dan pesan error, terhubung ke react-hook-form.
 *
 *   <FormField control={form.control} name="name" label="Nama fakultas"
 *     render={({ field }) => <Input {...field} />} />
 */
export function FormField<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
  TTransformed = TFieldValues,
>({
  control,
  name,
  label,
  description,
  orientation = 'vertical',
  render,
}: FormFieldProps<TFieldValues, TName, TTransformed>) {
  const id = useId()
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Field orientation={orientation} data-invalid={fieldState.invalid || undefined}>
          {label && <FieldLabel htmlFor={id}>{label}</FieldLabel>}
          {render({ field: { ...field, id, 'aria-invalid': fieldState.invalid }, fieldState })}
          {description && <FieldDescription>{description}</FieldDescription>}
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  )
}
