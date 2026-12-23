import {
  BookOpen,
  Building2,
  CalendarRange,
  DoorOpen,
  GraduationCap,
  House,
  IdCard,
  KeyRound,
  ShieldCheck,
  UserRoundCog,
  Users,
  type LucideIcon,
} from 'lucide-react'

export type MenuItem = {
  title: string
  path: string
  icon: LucideIcon
  /** Izin yang dibutuhkan; kosong = semua pengguna yang sudah masuk. */
  permission?: string
  /** Hanya untuk akun yang terhubung dengan data mahasiswa (halaman swalayan). */
  studentOnly?: boolean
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
    title: 'Mahasiswa',
    items: [
      {
        title: 'Beranda',
        path: '/beranda',
        icon: House,
        permission: 'student:read_own',
        studentOnly: true,
      },
      {
        title: 'Biodata',
        path: '/biodata',
        icon: IdCard,
        permission: 'student:read_own',
        studentOnly: true,
      },
    ],
  },
  {
    title: 'Data Akademik',
    items: [
      { title: 'Mahasiswa', path: '/mahasiswa', icon: GraduationCap, permission: 'student:read' },
      { title: 'Dosen', path: '/dosen', icon: UserRoundCog, permission: 'lecturer:read' },
      { title: 'Fakultas & Prodi', path: '/fakultas', icon: Building2, permission: 'faculty:read' },
      { title: 'Mata Kuliah', path: '/mata-kuliah', icon: BookOpen, permission: 'course:read' },
      { title: 'Ruang Kuliah', path: '/ruang', icon: DoorOpen, permission: 'room:read' },
      {
        title: 'Periode Akademik',
        path: '/periode-akademik',
        icon: CalendarRange,
        permission: 'academic_term:read',
      },
    ],
  },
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
export function visibleMenu(
  hasPermission: (permission: string) => boolean,
  isStudent = false,
): MenuSection[] {
  return menu
    .map((section) => ({
      ...section,
      items: section.items.filter(
        (item) =>
          (!item.studentOnly || isStudent) && (!item.permission || hasPermission(item.permission)),
      ),
    }))
    .filter((section) => section.items.length > 0)
}

/** Halaman pertama yang boleh diakses (tujuan setelah login / saat membuka "/"). */
export function firstAllowedPath(
  hasPermission: (permission: string) => boolean,
  isStudent = false,
): string {
  return visibleMenu(hasPermission, isStudent)[0]?.items[0]?.path ?? '/akun'
}
