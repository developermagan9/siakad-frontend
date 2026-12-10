import { UserRoundX } from 'lucide-react'
import type { ReactNode } from 'react'
import { useMyStudent, type StudentDetail } from '@/features/academic/api'
import { ApiError } from '@/shared/api/client'
import { EmptyState } from '@/shared/components/empty-state'
import { ErrorState } from '@/shared/components/error-state'
import { Skeleton } from '@/shared/ui/skeleton'

/**
 * Data mahasiswa milik akun yang sedang login (`GET /me/student`), dengan tampilan memuat/galat yang
 * sama untuk semua halaman swalayan mahasiswa.
 */
export function MyStudentGate({ children }: { children: (student: StudentDetail) => ReactNode }) {
  const me = useMyStudent()
  if (me.isPending) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-56 w-full rounded-xl" />
      </div>
    )
  }
  if (me.error) {
    if (me.error instanceof ApiError && me.error.status === 404) {
      return (
        <EmptyState
          icon={UserRoundX}
          title="Akun belum terhubung dengan data mahasiswa"
          description="Hubungi bagian akademik agar akun Anda dihubungkan dengan NIM."
        />
      )
    }
    return <ErrorState error={me.error} onRetry={() => void me.refetch()} />
  }
  return children(me.data)
}
