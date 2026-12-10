import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router'

export const PAGE_SIZE_OPTIONS = [10, 20, 50, 100] as const
const MAX_PAGE_SIZE = 100

type Primitive = string | number | boolean | null | undefined

/**
 * State halaman daftar (pagination, sort, pencarian, filter) yang disimpan di URL, sesuai format
 * API dokumen 06, 6.4: `?page=0&size=20&sort=name,asc&q=budi&studyProgramId=...`.
 * Keuntungan: bisa di-bookmark/dibagikan, tombol Back bekerja, dan refresh tidak kehilangan posisi.
 *
 *   const list = useListParams({ defaultSort: 'name,asc', filters: ['studyProgramId'] })
 *   useQuery({ queryKey: ['students', list.query], queryFn: () => getStudents(list.query) })
 */
export function useListParams<F extends string = never>(
  options: { defaultSize?: number; defaultSort?: string; filters?: readonly F[] } = {},
) {
  const { defaultSize = 20, defaultSort, filters = [] as readonly F[] } = options
  const [searchParams, setSearchParams] = useSearchParams()

  const page = Math.max(0, Number.parseInt(searchParams.get('page') ?? '0', 10) || 0)
  const rawSize = Number.parseInt(searchParams.get('size') ?? '', 10)
  const size = Number.isFinite(rawSize)
    ? Math.min(Math.max(rawSize, 1), MAX_PAGE_SIZE)
    : defaultSize
  const sort = searchParams.get('sort') ?? defaultSort
  const q = searchParams.get('q') ?? ''
  const filterKey = filters.join(',')
  const filterValues = useMemo(() => {
    const values = {} as Record<F, string | undefined>
    for (const key of filterKey ? (filterKey.split(',') as F[]) : []) {
      values[key] = searchParams.get(key) ?? undefined
    }
    return values
  }, [searchParams, filterKey])

  /** Ubah beberapa parameter sekaligus. Perubahan selain `page` mengembalikan ke halaman pertama. */
  const update = useCallback(
    (patch: Record<string, Primitive>, { replace = false } = {}) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          for (const [key, value] of Object.entries(patch)) {
            if (value === undefined || value === null || value === '') next.delete(key)
            else next.set(key, String(value))
          }
          if (!('page' in patch)) next.delete('page')
          if (next.get('page') === '0') next.delete('page')
          return next
        },
        { replace },
      )
    },
    [setSearchParams],
  )

  const query = useMemo(
    () => ({
      page,
      size,
      ...(sort ? { sort } : {}),
      ...(q ? { q } : {}),
      ...pickDefined(filterValues),
    }),
    [page, size, sort, q, filterValues],
  )

  return {
    page,
    size,
    sort,
    q,
    filters: filterValues,
    /** Objek siap kirim sebagai query parameter API. */
    query,
    setPage: useCallback((p: number) => update({ page: Math.max(0, p) }), [update]),
    setSize: useCallback((s: number) => update({ size: s }), [update]),
    setSort: useCallback((s: string | undefined) => update({ sort: s }), [update]),
    setQuery: useCallback(
      (value: string) => update({ q: value.trim() }, { replace: true }),
      [update],
    ),
    setFilter: useCallback((key: F, value: Primitive) => update({ [key]: value }), [update]),
    reset: useCallback(() => setSearchParams(new URLSearchParams()), [setSearchParams]),
    update,
  }
}

function pickDefined<T extends Record<string, string | undefined>>(values: T) {
  return Object.fromEntries(Object.entries(values).filter(([, v]) => v !== undefined)) as Partial<T>
}
