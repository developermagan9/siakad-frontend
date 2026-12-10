import { RotateCcw, Search } from 'lucide-react'
import type { FormEventHandler, ReactNode } from 'react'
import { cn } from '@/shared/lib/utils'
import { Button } from '@/shared/ui/button'

/**
 * Bar filter halaman daftar. Filter TIDAK langsung diterapkan saat diubah: pengguna mengisi lalu
 * menekan **Cari** (atau Enter); **Reset** mengosongkan semua filter. Pakai bersama
 * `useListFilterForm`:
 *
 *   const filters = useListFilterForm(list, { q: '', status: '' }, { onUnchanged: refetch })
 *   <FilterBar onSubmit={filters.apply} onReset={filters.reset} canReset={filters.canReset}>
 *     <TextField control={filters.control} name="q" label="Kata kunci" icon={Search} />
 *     <SelectField control={filters.control} name="status" label="Status" allLabel="Semua" options={…} />
 *   </FilterBar>
 */
export function FilterBar({
  onSubmit,
  onReset,
  canReset = true,
  submitLabel = 'Cari',
  children,
  className,
}: {
  onSubmit: FormEventHandler<HTMLFormElement>
  onReset: () => void
  canReset?: boolean
  submitLabel?: string
  children: ReactNode
  className?: string
}) {
  return (
    <form
      role="search"
      noValidate
      onSubmit={onSubmit}
      className={cn(
        'flex flex-col gap-3 rounded-lg border bg-card p-4 @4xl/main:flex-row @4xl/main:items-end',
        className,
      )}
    >
      <div className="grid flex-1 gap-3 @2xl/main:grid-cols-2 @4xl/main:grid-cols-[repeat(auto-fit,minmax(11rem,1fr))] [&>*]:min-w-0">
        {children}
      </div>
      <div className="flex shrink-0 gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={onReset}
          disabled={!canReset}
          className="flex-1 @4xl/main:flex-none"
        >
          <RotateCcw />
          Reset
        </Button>
        <Button type="submit" className="flex-1 @4xl/main:flex-none">
          <Search />
          {submitLabel}
        </Button>
      </div>
    </form>
  )
}
