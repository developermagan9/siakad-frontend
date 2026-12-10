import { ShieldX } from 'lucide-react'
import { Link } from 'react-router'
import { EmptyState } from '@/shared/components/empty-state'
import { Button } from '@/shared/ui/button'

/** Ditampilkan bila pengguna membuka halaman tanpa izin yang diperlukan. */
export function ForbiddenPage() {
  return (
    <EmptyState
      className="min-h-[60vh]"
      icon={ShieldX}
      title="Akses ditolak"
      description="Akun Anda tidak memiliki izin untuk membuka halaman ini. Hubungi administrator bila Anda memerlukan akses."
      action={
        <Button asChild variant="outline">
          <Link to="/">Kembali ke halaman utama</Link>
        </Button>
      }
    />
  )
}
