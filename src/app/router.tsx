import { createBrowserRouter } from 'react-router'
import { GuestOnly, HomeRedirect, RequireAuth, RequirePermission } from '@/app/auth/AuthGuards'
import { AppLayout } from '@/app/layout/AppLayout'
import { ForceChangePasswordPage } from '@/features/auth/ForceChangePasswordPage'
import { ForgotPasswordPage } from '@/features/auth/ForgotPasswordPage'
import { LoginPage } from '@/features/auth/LoginPage'
import { ResetPasswordPage } from '@/features/auth/ResetPasswordPage'
import { NotFoundPage } from '@/features/home/NotFoundPage'
import { PageLoading } from '@/features/placeholder/PageLoading'

/**
 * Rute aplikasi. Path halaman harus sama dengan `path` di menu (`src/app/navigation/menu.ts`).
 * Halaman yang butuh izin dibungkus RequirePermission (backend tetap memeriksa ulang).
 */
export const router = createBrowserRouter([
  {
    element: <GuestOnly />,
    children: [{ path: '/login', element: <LoginPage /> }],
  },
  // Bisa dibuka tanpa login (tautan dari email).
  { path: '/lupa-password', element: <ForgotPasswordPage /> },
  { path: '/reset-password', element: <ResetPasswordPage /> },
  {
    element: <RequireAuth />,
    children: [
      { path: '/ganti-password', element: <ForceChangePasswordPage /> },
      {
        element: <AppLayout />,
        hydrateFallbackElement: <PageLoading />,
        children: [
          { index: true, element: <HomeRedirect /> },
          {
            path: 'akun',
            lazy: () =>
              import('@/features/account/AccountPage').then((m) => ({ Component: m.AccountPage })),
          },
          {
            path: 'pengguna',
            lazy: () =>
              import('@/features/users/UsersPage').then((m) => ({
                Component: () => (
                  <RequirePermission permission="user:read">
                    <m.UsersPage />
                  </RequirePermission>
                ),
              })),
          },
          {
            path: 'pengguna/:id',
            lazy: () =>
              import('@/features/users/UserDetailPage').then((m) => ({
                Component: () => (
                  <RequirePermission permission="user:read">
                    <m.UserDetailPage />
                  </RequirePermission>
                ),
              })),
          },
          {
            path: 'peran',
            lazy: () =>
              import('@/features/roles/RolesPage').then((m) => ({
                Component: () => (
                  <RequirePermission permission="role:read">
                    <m.RolesPage />
                  </RequirePermission>
                ),
              })),
          },
          // Katalog komponen bersama, HANYA saat development (tidak ikut build produksi).
          ...(import.meta.env.DEV
            ? [
                {
                  path: '_dev/komponen',
                  lazy: () =>
                    import('@/features/dev/ComponentsShowcasePage').then((m) => ({
                      Component: m.ComponentsShowcasePage,
                    })),
                },
              ]
            : []),
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
])
