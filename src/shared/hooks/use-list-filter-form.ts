import { useCallback, useMemo } from 'react'
import { useForm, type DefaultValues } from 'react-hook-form'

type ListLike = {
  q: string
  filters: Partial<Record<string, string>>
  update: (patch: Record<string, string | number | boolean | null | undefined>) => void
}

/**
 * Form filter untuk halaman daftar yang memakai `useListParams`. Nilai yang diketik/dipilih hanya
 * DRAF; baru diterapkan ke URL (dan memicu request ke backend) saat `apply` dipanggil (tombol Cari
 * atau Enter). `reset` mengosongkan semua filter. Kunci `q` dipetakan ke pencarian `?q=`, kunci lain
 * ke filter dengan nama yang sama (harus terdaftar di `useListParams({ filters })`).
 *
 *   const list = useListParams({ defaultSort: 'fullName,asc', filters: ['status'] as const })
 *   const filters = useListFilterForm(list, { q: '', status: '' }, { onUnchanged: () => query.refetch() })
 */
export function useListFilterForm<T extends Record<string, string>>(
  list: ListLike,
  empty: T,
  options: {
    /** Dipanggil saat Cari ditekan tanpa perubahan filter, mis. untuk memuat ulang data. */
    onUnchanged?: () => void
  } = {},
) {
  const keys = Object.keys(empty) as (keyof T & string)[]
  const keySig = keys.join(',')

  // Filter yang sedang berlaku (dari URL). Form ikut berubah bila URL berubah, mis. tombol Back.
  const applied = useMemo(() => {
    const out = {} as Record<string, string>
    for (const key of keySig.split(',')) {
      out[key] = key === 'q' ? list.q : (list.filters[key] ?? '')
    }
    return out as T
  }, [keySig, list.q, list.filters])

  const form = useForm<T>({ values: applied, defaultValues: empty as DefaultValues<T> })
  const { onUnchanged } = options

  const apply = form.handleSubmit((values) => {
    const patch: Record<string, string> = {}
    let changed = false
    for (const key of keys) {
      const next = String(values[key] ?? '').trim()
      patch[key] = next
      if (next !== applied[key]) changed = true
    }
    if (changed) list.update(patch)
    else onUnchanged?.()
  })

  const reset = useCallback(() => {
    form.reset(empty)
    list.update(Object.fromEntries(Object.keys(empty).map((k) => [k, ''])))
  }, [form, empty, list])

  const isActive = keys.some((key) => applied[key] !== empty[key])

  return {
    form,
    control: form.control,
    /** Handler submit untuk FilterBar (tombol Cari / Enter). */
    apply,
    /** Kosongkan semua filter dan terapkan. */
    reset,
    /** Ada filter yang sedang berlaku. */
    isActive,
    /** Tombol Reset aktif bila ada filter berlaku atau draf yang belum diterapkan. */
    canReset: isActive || form.formState.isDirty,
  }
}
