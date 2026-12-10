import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react'
import { PAGE_SIZE_OPTIONS } from '@/shared/hooks/use-list-params'
import { formatNumber } from '@/shared/lib/format'
import { Button } from '@/shared/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'

/** Navigasi halaman untuk data yang dipaginasi di server (page dimulai dari 0, dokumen 06). */
export function DataTablePagination({
  page,
  size,
  totalItems,
  onPageChange,
  onSizeChange,
}: {
  page: number
  size: number
  totalItems: number
  onPageChange: (page: number) => void
  onSizeChange?: (size: number) => void
}) {
  const totalPages = Math.max(1, Math.ceil(totalItems / size))
  const first = totalItems === 0 ? 0 : page * size + 1
  const last = Math.min(totalItems, (page + 1) * size)

  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 text-sm">
      <p className="text-muted-foreground tabular-nums">
        Menampilkan {formatNumber(first)}–{formatNumber(last)} dari {formatNumber(totalItems)}
      </p>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        {onSizeChange && (
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground">Baris per halaman</span>
            <Select value={String(size)} onValueChange={(v) => onSizeChange(Number(v))}>
              <SelectTrigger size="sm" className="w-18" aria-label="Baris per halaman">
                <SelectValue />
              </SelectTrigger>
              <SelectContent align="end">
                {PAGE_SIZE_OPTIONS.map((option) => (
                  <SelectItem key={option} value={String(option)}>
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
        <div className="flex items-center gap-1">
          <span className="mr-2 tabular-nums">
            Halaman {formatNumber(Math.min(page + 1, totalPages))} dari {formatNumber(totalPages)}
          </span>
          <Button
            variant="outline"
            size="icon-sm"
            aria-label="Halaman pertama"
            disabled={page <= 0}
            onClick={() => onPageChange(0)}
          >
            <ChevronsLeft />
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            aria-label="Halaman sebelumnya"
            disabled={page <= 0}
            onClick={() => onPageChange(page - 1)}
          >
            <ChevronLeft />
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            aria-label="Halaman berikutnya"
            disabled={page >= totalPages - 1}
            onClick={() => onPageChange(page + 1)}
          >
            <ChevronRight />
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            aria-label="Halaman terakhir"
            disabled={page >= totalPages - 1}
            onClick={() => onPageChange(totalPages - 1)}
          >
            <ChevronsRight />
          </Button>
        </div>
      </div>
    </div>
  )
}
