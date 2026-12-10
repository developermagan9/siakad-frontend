import { RotateCw, TriangleAlert } from 'lucide-react'
import { EmptyState } from '@/shared/components/empty-state'
import { ApiError } from '@/shared/api/client'
import { errorMessage } from '@/shared/lib/errors'
import { Button } from '@/shared/ui/button'

/** Tampilan saat data gagal dimuat, dengan tombol coba lagi dan kode referensi bila ada. */
export function ErrorState({
  error,
  onRetry,
  title = 'Data gagal dimuat',
  className,
}: {
  error: unknown
  onRetry?: () => void
  title?: string
  className?: string
}) {
  const traceId = error instanceof ApiError ? error.traceId : undefined
  return (
    <EmptyState
      className={className}
      icon={TriangleAlert}
      title={title}
      description={
        <>
          {errorMessage(error)}
          {traceId && <span className="mt-1 block text-xs">Kode referensi: {traceId}</span>}
        </>
      }
      action={
        onRetry && (
          <Button variant="outline" onClick={onRetry}>
            <RotateCw />
            Coba lagi
          </Button>
        )
      }
    />
  )
}
