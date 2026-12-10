import { zodResolver } from '@hookform/resolvers/zod'
import {
  useForm,
  type FieldValues,
  type Path,
  type UseFormProps,
  type UseFormReturn,
} from 'react-hook-form'
import type { z } from 'zod'
import { ApiError } from '@/shared/api/client'

/**
 * `useForm` + validasi Zod (dokumen 08: React Hook Form + Zod). Tipe nilai form diturunkan dari
 * skema; `handleSubmit` menerima hasil parse (output skema).
 *
 *   const schema = z.object({ code: z.string().min(1, 'Wajib diisi'), name: z.string().min(1) })
 *   const form = useZodForm(schema, { defaultValues: { code: '', name: '' } })
 */
export function useZodForm<Schema extends z.ZodType<FieldValues, FieldValues>>(
  schema: Schema,
  props?: Omit<UseFormProps<z.input<Schema>, unknown, z.output<Schema>>, 'resolver'>,
): UseFormReturn<z.input<Schema>, unknown, z.output<Schema>> {
  return useForm<z.input<Schema>, unknown, z.output<Schema>>({
    resolver: zodResolver(schema),
    mode: 'onTouched',
    ...props,
  })
}

/**
 * Memetakan error validasi dari backend (RFC 7807 `errors[{ field, message }]`) ke field form.
 * Mengembalikan true bila ada error field yang dipasang; bila false, tampilkan sebagai toast.
 *
 *   onError: (err) => { if (!applyServerErrors(form, err)) notify.error(err) }
 */
export function applyServerErrors<T extends FieldValues>(
  form: Pick<UseFormReturn<T, unknown, unknown>, 'setError' | 'getValues'>,
  error: unknown,
): boolean {
  if (!(error instanceof ApiError) || error.fieldErrors.length === 0) return false
  const known = new Set(Object.keys(form.getValues() as object))
  let applied = 0
  for (const { field, message } of error.fieldErrors) {
    const root = field.split('.')[0] ?? field
    if (!known.has(root)) continue
    form.setError(field as Path<T>, { type: 'server', message }, { shouldFocus: applied === 0 })
    applied++
  }
  return applied > 0
}
