import type { ReactNode } from 'react'
import { Navigate, Outlet, useLocation, useSearchParams } from 'react-router'
import { useAuth } from '@/app/auth/useAuth'
import { firstAllowedPath } from '@/app/navigation/menu'
import { resolveRedirectTarget } from '@/features/auth/redirect'
import { ForbiddenPage } from '@/features/errors/ForbiddenPage'
import { PageLoading } from '@/features/placeholder/PageLoading'

export const CHANGE_PASSWORD_PATH = '/ganti-password'

function FullScreenLoading() {
  return (
    <div className="flex min-h-svh items-center justify-center p-6">
      <PageLoading />
    </div>
  )
}

/** Wajib login. Pengguna dengan kata sandi sementara diarahkan ke halaman ganti kata sandi. */
export function RequireAuth() {
  const { user, isInitializing } = useAuth()
  const location = useLocation()

  if (isInitializing) return <FullScreenLoading />

  if (!user) {
    const next = `${location.pathname}${location.search}${location.hash}`
    const target = next && next !== '/' ? `/login?next=${encodeURIComponent(next)}` : '/login'
    return <Navigate to={target} replace />
  }

  if (user.mustChangePassword && location.pathname !== CHANGE_PASSWORD_PATH) {
    return <Navigate to={CHANGE_PASSWORD_PATH} replace />
  }
  if (!user.mustChangePassword && location.pathname === CHANGE_PASSWORD_PATH) {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}

/**
 * Halaman untuk tamu (login). Pengguna yang sudah masuk diarahkan ke `?next=` (halaman yang tadi
 * dibuka sebelum diminta login) atau ke halaman utama. Pengalihan ini juga yang berjalan tepat
 * setelah login berhasil, karena halaman login langsung di-unmount begitu status login berubah.
 */
export function GuestOnly() {
  const { isAuthenticated, isInitializing } = useAuth()
  const [searchParams] = useSearchParams()
  if (isInitializing) return <FullScreenLoading />
  if (isAuthenticated)
    return <Navigate to={resolveRedirectTarget(searchParams.get('next'))} replace />
  return <Outlet />
}

/**
 * Tampilkan halaman hanya bila pengguna memiliki izinnya. Ini kenyamanan tampilan; pemeriksaan
 * sebenarnya selalu di backend (dokumen 07, 7.1).
 */
export function RequirePermission({
  permission,
  children,
}: {
  permission: string
  children: ReactNode
}) {
  const { hasPermission } = useAuth()
  return hasPermission(permission) ? children : <ForbiddenPage />
}

/** "/" → menu pertama yang boleh diakses pengguna (mahasiswa: Beranda). */
export function HomeRedirect() {
  const { hasPermission, user } = useAuth()
  return <Navigate to={firstAllowedPath(hasPermission, !!user?.studentId)} replace />
}
