import type { ReactNode } from 'react'

export type DataTableColumn<T> = {
  /** Kunci kolom; untuk kolom `sortable` juga dipakai sebagai nama field sort ke API. */
  id: string
  header: ReactNode
  cell: (row: T, index: number) => ReactNode
  sortable?: boolean
  align?: 'left' | 'center' | 'right'
  /** Kelas untuk <th> dan <td>, mis. lebar kolom: 'w-32'. */
  className?: string
}

export type SortDirection = 'asc' | 'desc'

/** "name,asc" → { field: 'name', direction: 'asc' } */
export function parseSort(sort: string | undefined) {
  if (!sort) return undefined
  const [field, dir] = sort.split(',')
  if (!field) return undefined
  return { field, direction: (dir === 'desc' ? 'desc' : 'asc') as SortDirection }
}

/** Urutan klik header: naik → turun → tanpa sort. */
export function nextSort(current: string | undefined, field: string): string | undefined {
  const parsed = parseSort(current)
  if (parsed?.field !== field) return `${field},asc`
  return parsed.direction === 'asc' ? `${field},desc` : undefined
}
