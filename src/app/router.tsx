import type { ComponentType } from 'react'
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
          // Swalayan mahasiswa (data milik akun yang login).
          {
            path: 'beranda',
            lazy: guarded('student:read_own', () =>
              import('@/features/student/StudentHomePage').then((m) => m.StudentHomePage),
            ),
          },
          {
            path: 'biodata',
            lazy: guarded('student:read_own', () =>
              import('@/features/student/BiodataPage').then((m) => m.BiodataPage),
            ),
          },
          // Data akademik.
          {
            path: 'mahasiswa',
            lazy: guarded('student:read', () =>
              import('@/features/academic/StudentsPage').then((m) => m.StudentsPage),
            ),
          },
          {
            path: 'mahasiswa/:id',
            lazy: guarded('student:read', () =>
              import('@/features/academic/StudentDetailPage').then((m) => m.StudentDetailPage),
            ),
          },
          {
            path: 'dosen',
            lazy: guarded('lecturer:read', () =>
              import('@/features/academic/LecturersPage').then((m) => m.LecturersPage),
            ),
          },
          {
            path: 'fakultas',
            lazy: guarded('faculty:read', () =>
              import('@/features/academic/FacultiesPage').then((m) => m.FacultiesPage),
            ),
          },
          {
            path: 'mata-kuliah',
            lazy: guarded('course:read', () =>
              import('@/features/courses/CoursesPage').then((m) => m.CoursesPage),
            ),
          },
          {
            path: 'ruang',
            lazy: guarded('room:read', () =>
              import('@/features/rooms/RoomsPage').then((m) => m.RoomsPage),
            ),
          },
          {
            path: 'periode-akademik',
            lazy: guarded('academic_term:read', () =>
              import('@/features/academic-terms/AcademicTermsPage').then(
                (m) => m.AcademicTermsPage,
              ),
            ),
          },
          // Manajemen akses.
          {
            path: 'pengguna',
            lazy: guarded('user:read', () =>
              import('@/features/users/UsersPage').then((m) => m.UsersPage),
            ),
          },
          {
            path: 'pengguna/:id',
            lazy: guarded('user:read', () =>
              import('@/features/users/UserDetailPage').then((m) => m.UserDetailPage),
            ),
          },
          {
            path: 'peran',
            lazy: guarded('role:read', () =>
              import('@/features/roles/RolesPage').then((m) => m.RolesPage),
            ),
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

/** Rute lazy yang hanya dirender bila pengguna memiliki izin (selain itu halaman 403). */
function guarded(permission: string, load: () => Promise<ComponentType>) {
  return () =>
    load().then((Page) => ({
      Component: () => (
        <RequirePermission permission={permission}>
          <Page />
        </RequirePermission>
      ),
    }))
}
