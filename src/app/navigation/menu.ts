import { KeyRound, ShieldCheck, Users, type LucideIcon } from 'lucide-react'

export type MenuItem = {
  title: string
  path: string
  icon: LucideIcon
  /** Izin yang dibutuhkan; kosong = semua pengguna yang sudah masuk. */
  permission?: string
}

export type MenuSection = {
  title: string
  items: MenuItem[]
}

/**
 * Menu sidebar (statis). Menu disaring dengan izin yang sama seperti backend, tetapi ini hanya
 * kenyamanan tampilan: setiap endpoint tetap memeriksa izinnya sendiri.
 *
 * Halaman baru: tambahkan item di sini dan rute dengan path yang sama di `src/app/router.tsx`.
 */
export const menu: MenuSection[] = [
  {
    title: 'Manajemen Akses',
    items: [
      { title: 'Pengguna', path: '/pengguna', icon: Users, permission: 'user:read' },
      { title: 'Peran & Izin', path: '/peran', icon: ShieldCheck, permission: 'role:read' },
    ],
  },
  {
    title: 'Akun',
    items: [{ title: 'Akun & Keamanan', path: '/akun', icon: KeyRound }],
  },
]

/** Menu yang boleh dilihat pengguna; section kosong dibuang. */
export function visibleMenu(hasPermission: (permission: string) => boolean): MenuSection[] {
  return menu
    .map((section) => ({
      ...section,
      items: section.items.filter((item) => !item.permission || hasPermission(item.permission)),
    }))
    .filter((section) => section.items.length > 0)
}

/** Halaman pertama yang boleh diakses (tujuan setelah login / saat membuka "/"). */
export function firstAllowedPath(hasPermission: (permission: string) => boolean): string {
  return visibleMenu(hasPermission)[0]?.items[0]?.path ?? '/akun'
}
