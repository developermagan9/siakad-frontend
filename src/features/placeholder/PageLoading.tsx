import { Skeleton } from '@/shared/ui/skeleton'

/** Tampilan sementara saat kode halaman (lazy) masih diunduh. */
export function PageLoading() {
  return (
    <div className="space-y-5 md:space-y-6" aria-busy="true" aria-label="Memuat halaman">
      <Skeleton className="h-8 w-48" />
      <div className="grid gap-4 md:grid-cols-3 lg:gap-6">
        {Array.from({ length: 3 }, (_, i) => (
          <Skeleton key={i} className="h-32 rounded-xl" />
        ))}
      </div>
      <Skeleton className="h-80 rounded-xl" />
    </div>
  )
}
