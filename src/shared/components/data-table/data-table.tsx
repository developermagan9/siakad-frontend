import { ArrowDown, ArrowUp, ChevronsUpDown, SearchX } from 'lucide-react'
import type { ReactNode } from 'react'
import { DataTablePagination } from '@/shared/components/data-table/data-table-pagination'
import { nextSort, parseSort, type DataTableColumn } from '@/shared/components/data-table/types'
import { EmptyState } from '@/shared/components/empty-state'
import { ErrorState } from '@/shared/components/error-state'
import { cn } from '@/shared/lib/utils'
import { Skeleton } from '@/shared/ui/skeleton'
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shared/ui/table'

const alignClass = { left: 'text-left', center: 'text-center', right: 'text-right' } as const

export type DataTableProps<T> = {
  columns: DataTableColumn<T>[]
  rows: T[] | undefined
  getRowId: (row: T) => string
  /** Untuk pembaca layar; tidak tampil. */
  caption: string
  totalItems?: number
  page?: number
  size?: number
  sort?: string
  onPageChange?: (page: number) => void
  onSizeChange?: (size: number) => void
  onSortChange?: (sort: string | undefined) => void
  /** Pertama kali memuat: tampilkan baris skeleton. */
  isLoading?: boolean
  /** Memuat ulang (ganti halaman/sort): data lama tetap tampil, sedikit diredupkan. */
  isFetching?: boolean
  error?: unknown
  onRetry?: () => void
  /** Tampilan saat tidak ada data. Default: "Tidak ada data". */
  empty?: ReactNode
}

/**
 * Tabel data dengan pagination & sort di server. Paling ringkas dipakai bersama `useListParams`:
 *
 *   const list = useListParams({ defaultSort: 'name,asc' })
 *   const query = useQuery({ queryKey: ['faculties', list.query], queryFn: ..., placeholderData: keepPreviousData })
 *   <DataTable
 *     caption="Daftar fakultas" columns={columns} getRowId={(r) => r.id}
 *     rows={query.data?.items} totalItems={query.data?.totalItems}
 *     page={list.page} size={list.size} sort={list.sort}
 *     onPageChange={list.setPage} onSizeChange={list.setSize} onSortChange={list.setSort}
 *     isLoading={query.isPending} isFetching={query.isFetching} error={query.error} onRetry={query.refetch}
 *   />
 */
export function DataTable<T>({
  columns,
  rows,
  getRowId,
  caption,
  totalItems,
  page = 0,
  size = 20,
  sort,
  onPageChange,
  onSizeChange,
  onSortChange,
  isLoading = false,
  isFetching = false,
  error,
  onRetry,
  empty,
}: DataTableProps<T>) {
  const activeSort = parseSort(sort)
  const showError = !!error && !rows
  const showSkeleton = isLoading && !rows

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-lg border bg-card">
        <Table aria-busy={isLoading || isFetching || undefined}>
          <TableCaption className="sr-only">{caption}</TableCaption>
          <TableHeader className="bg-muted/50">
            <TableRow>
              {columns.map((column) => {
                const sorted = activeSort?.field === column.id ? activeSort.direction : undefined
                const align = alignClass[column.align ?? 'left']
                return (
                  <TableHead
                    key={column.id}
                    className={cn('h-11 px-4', align, column.className)}
                    aria-sort={
                      sorted === 'asc' ? 'ascending' : sorted === 'desc' ? 'descending' : undefined
                    }
                  >
                    {column.sortable && onSortChange ? (
                      <button
                        type="button"
                        className={cn(
                          '-mx-2 inline-flex items-center gap-1 rounded-md px-2 py-1 hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                          sorted && 'text-foreground',
                        )}
                        onClick={() => onSortChange(nextSort(sort, column.id))}
                      >
                        {column.header}
                        {sorted === 'asc' ? (
                          <ArrowUp className="size-3.5" aria-hidden />
                        ) : sorted === 'desc' ? (
                          <ArrowDown className="size-3.5" aria-hidden />
                        ) : (
                          <ChevronsUpDown className="size-3.5 opacity-50" aria-hidden />
                        )}
                      </button>
                    ) : (
                      column.header
                    )}
                  </TableHead>
                )
              })}
            </TableRow>
          </TableHeader>
          <TableBody className={cn('transition-opacity', isFetching && !isLoading && 'opacity-60')}>
            {showError ? (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={columns.length}>
                  <ErrorState error={error} onRetry={onRetry} />
                </TableCell>
              </TableRow>
            ) : showSkeleton ? (
              Array.from({ length: Math.min(size, 8) }, (_, i) => (
                <TableRow key={i} className="hover:bg-transparent">
                  {columns.map((column) => (
                    <TableCell key={column.id} className="px-4 py-3">
                      <Skeleton className="h-4 w-full max-w-40" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : !rows || rows.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={columns.length}>
                  {empty ?? <EmptyState icon={SearchX} title="Tidak ada data" />}
                </TableCell>
              </TableRow>
            ) : (
              rows.map((row, index) => (
                <TableRow key={getRowId(row)}>
                  {columns.map((column) => (
                    <TableCell
                      key={column.id}
                      className={cn(
                        'px-4 py-3',
                        alignClass[column.align ?? 'left'],
                        column.className,
                      )}
                    >
                      {column.cell(row, index)}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {onPageChange && totalItems !== undefined && (
        <DataTablePagination
          page={page}
          size={size}
          totalItems={totalItems}
          onPageChange={onPageChange}
          onSizeChange={onSizeChange}
        />
      )}
    </div>
  )
}
