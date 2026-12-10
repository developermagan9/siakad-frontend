# siakad-frontend — panduan pengembangan

SPA web SIAKAD: React 19, TypeScript (strict), Vite, Tailwind CSS 4, shadcn/ui (Radix), TanStack
Query, React Router. Klien API di-generate dari OpenAPI backend.

## Menjalankan lokal

Backend harus sudah jalan (lihat `siakad-backend/DEVELOPMENT.md`).

```bash
pnpm install
pnpm dev
```

Buka http://localhost:5173.

Akun lokal pertama (dibuat `siakad-migrations/dev/local-setup.sh`): `superadmin` / `Siakad2026`,
wajib ganti kata sandi saat login pertama.

## Cakupan saat ini

**Autentikasi**, **manajemen akses**, dan **fondasi data akademik** (fakultas/prodi, dosen,
mahasiswa beserta akun loginnya, serta halaman swalayan mahasiswa). Modul akademik lain belum ada.

| Halaman                                                                                    | Path                                        | Akses                                         |
| ------------------------------------------------------------------------------------------ | ------------------------------------------- | --------------------------------------------- |
| Masuk                                                                                      | `/login`                                    | tamu                                          |
| Lupa kata sandi / reset & aktivasi akun dari email                                         | `/lupa-password`, `/reset-password?token=…` | publik                                        |
| Ganti kata sandi sementara                                                                 | `/ganti-password`                           | login, saat `mustChangePassword`              |
| Beranda mahasiswa (identitas akademik, dosen wali, pintasan)                               | `/beranda`                                  | `student:read_own` + akun terhubung mahasiswa |
| Biodata mahasiswa (hanya baca)                                                             | `/biodata`                                  | `student:read_own` + akun terhubung mahasiswa |
| Mahasiswa (daftar + filter, tambah + akun otomatis, detail: ubah data, aktivasi ulang)     | `/mahasiswa`, `/mahasiswa/:id`              | `student:read` (ubah: `student:write`)        |
| Dosen (daftar + filter, tambah/ubah)                                                       | `/dosen`                                    | `lecturer:read` (ubah: `lecturer:write`)      |
| Fakultas & Program Studi                                                                   | `/fakultas`                                 | `faculty:read` (ubah: `faculty:write`)        |
| Pengguna (daftar, tambah, detail: data, peran, status, buka kunci, reset kata sandi, sesi) | `/pengguna`, `/pengguna/:id`                | `user:read` (ubah: `user:write`)              |
| Peran & Izin                                                                               | `/peran`                                    | `role:read` (ubah: `role:write`)              |
| Akun & Keamanan (profil, ganti kata sandi, sesi aktif)                                     | `/akun`                                     | semua yang login                              |

Tambah mahasiswa membuat akun login (username = NIM, peran Mahasiswa). Bila email diisi, backend
mengirim tautan aktivasi; bila tidak, kata sandi sementara ditampilkan **sekali** di
`TemporaryPasswordDialog` (tidak disimpan di mana pun di frontend).

Peran bawaan selain Super Admin (mis. Mahasiswa) bisa diubah tetapi tidak bisa dihapus. Izin
swalayan (`selfService`, label "· swalayan") boleh diberikan walau admin tidak memilikinya; aturan
ini dicerminkan di `canAssignRole` / `selfServiceChecker` (`src/features/roles/api.ts`).

## Sesi & autentikasi (`src/app/auth/`)

- **Access token** hanya di memori (`tokenStore.ts`); **refresh token** di cookie HttpOnly yang
  tidak bisa dibaca JavaScript. Saat aplikasi dibuka, `AuthProvider` memulihkan sesi lewat
  `POST /auth/refresh` (satu 401 di console saat belum login itu normal).
- `src/shared/api/client.ts`: bila API menjawab 401, sesi diperbarui sekali lalu request **diulang**,
  termasuk POST/PUT/PATCH (body disalin sebelum dikirim).
- Refresh dijalankan bergiliran di **semua tab** (Web Locks API). Backend memutar refresh token
  setiap dipakai; bila dua tab tetap bentrok, backend menjawab `409 AUTH_REFRESH_STALE` dan
  permintaan diulang otomatis. Login/logout di satu tab diteruskan ke tab lain (BroadcastChannel).
- Guard (`AuthGuards.tsx`): `RequireAuth` (dan paksa ke `/ganti-password` bila kata sandi masih
  sementara), `GuestOnly` (kembali ke `?next=` setelah login, hanya path internal),
  `RequirePermission` (tampilkan "Akses ditolak"). Ini kenyamanan tampilan; backend tetap
  memeriksa izin di setiap endpoint.
- Kebijakan kata sandi dicerminkan dari backend di `src/features/auth/passwordPolicy.ts`.

## Layout & menu

`src/app/layout/`: `AppLayout` (sidebar + header + konten), `AppSidebar`, `AppHeader`.
Identitas kampus statis di `src/app/config/brand.ts`; judul tab `SIA | Universitas Sanata Dharma`.

Menu sidebar statis di `src/app/navigation/menu.ts`, disaring dengan izin pengguna
(`visibleMenu`). Item `studentOnly` (menu swalayan mahasiswa) hanya tampil bila `user.studentId`
terisi. Setelah login, `/` diarahkan ke menu pertama yang boleh diakses (mahasiswa: Beranda).
Halaman baru: tambahkan item menu (dengan `permission`) dan rute dengan path yang sama di
`src/app/router.tsx` memakai helper `guarded(izin, () => import(...))`.

Mode gelap memakai `next-themes` (class `.dark`, disimpan di `localStorage` `siakad-theme`).

## Responsif: pakai lebar konten, bukan lebar layar

Area konten dibungkus `@container/main` (`AppLayout.tsx`). Karena sidebar memakan 256px, lebar
layar bukan ukuran yang tepat untuk menentukan jumlah kolom. Contoh: di laptop 1366px dengan
scaling 125%, layar "lg" hanya menyisakan ~770px untuk konten. Untuk grid halaman pakai varian
container:

```tsx
<div className="grid gap-4 @3xl/main:grid-cols-3 @5xl/main:gap-6">   // bukan md:grid-cols-3
```

Patokan lebar konten: `@3xl` = 768px, `@4xl` = 896px, `@5xl` = 1024px. Untuk isi kartu yang
bergantung pada lebar kartunya sendiri, beri kartu `@container/<nama>`.
Uji halaman baru minimal di lebar layar 1093px dan 1366px.

## Komponen & hooks bersama

Pakai ini sebelum membuat sendiri. Contoh hidup semuanya ada di **http://localhost:5173/_dev/komponen**
(hanya saat `pnpm dev`, tidak ikut build produksi; kode: `src/features/dev/ComponentsShowcasePage.tsx`).

**Field form** (`src/shared/components/`, semuanya terhubung react-hook-form lewat `control` +
`name`, otomatis menampilkan label, deskripsi, dan pesan error)

| Komponen                                          | Kegunaan                                                                                 |
| ------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| `TextField`                                       | Input satu baris (`type`, `icon`, `transform` mis. huruf kapital)                        |
| `PasswordField`                                   | Kata sandi dengan tombol tampilkan/sembunyikan                                           |
| `TextareaField`                                   | Teks banyak baris                                                                        |
| `SelectField`                                     | Dropdown pilihan tunggal (`options`, `placeholder`, `allLabel` untuk "Semua …")          |
| `CheckboxGroupField`                              | Pilihan banyak (`variant="card"`/`list`, kelompok lewat `option.group`, alasan nonaktif) |
| `FormField`                                       | Dasar semua field di atas; pakai untuk input khusus (`render={({ field }) => …}`)        |
| `SelectInput` / `CheckboxGroup` / `PasswordInput` | Versi tanpa form (controlled `value` + `onChange`)                                       |

Pilihan untuk dropdown/checkbox memakai tipe `Option` (`src/shared/components/types.ts`).

**Komponen lain**

| Komponen                            | Kegunaan                                                                                             |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `FilterBar` + `useListFilterForm`   | Filter halaman daftar dengan tombol **Cari** & **Reset**; filter tidak diterapkan sebelum Cari/Enter |
| `FormDialog` + `FormDialogForm`     | Dialog tambah/ubah data: judul, form, tombol Batal/Simpan; isi di-mount ulang tiap dibuka            |
| `ConfirmProvider` + `useConfirm()`  | Dialog konfirmasi imperatif: `if (await confirm({ title, destructive: true })) …`                    |
| `ActionButton`                      | Satu aksi async: konfirmasi (opsional) → loading → toast sukses/gagal; klik ganda diabaikan          |
| `LoadingButton`                     | Button + spinner, otomatis disabled & `aria-busy` saat `loading`                                     |
| `PageHeader`                        | Judul + deskripsi + tombol aksi halaman                                                              |
| `SectionCard`                       | Kartu bagian halaman: judul, deskripsi, aksi kanan atas, isi                                         |
| `DescriptionList`                   | Daftar label–nilai untuk tampilan detail                                                             |
| `DataTable` + `DataTablePagination` | Tabel dengan pagination & sort di server, skeleton, state kosong/error                               |
| `RowActions`                        | Menu "⋯" per baris; aksi berbahaya dipisah & bisa minta konfirmasi                                   |
| `EmptyState` / `ErrorState`         | "Belum ada data" / "Gagal dimuat" (+ coba lagi, kode referensi)                                      |
| `SearchInput`                       | Pencarian langsung (debounce) untuk kasus khusus; halaman daftar memakai `FilterBar`                 |

**Hooks** (`src/shared/hooks/`)

| Hook                                         | Kegunaan                                                                                     |
| -------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `useBoolean`                                 | `value`, `setTrue`, `setFalse`, `toggle` (setter stabil), mis. buka/tutup dialog             |
| `useDebouncedValue` / `useDebouncedCallback` | Tunda nilai/fungsi (pencarian, autosave); callback punya `cancel()`/`flush()`                |
| `useListParams`                              | Page/size/sort/q/filter di URL sesuai format API (dokumen 06, 6.4), siap untuk query         |
| `useListFilterForm`                          | Draf filter (form) yang baru diterapkan ke `useListParams` saat Cari; `reset`, `canReset`    |
| `useAsyncAction`                             | Jalankan aksi async dengan `isRunning`/`error`, cegah klik ganda                             |
| `useLocalStorage`                            | Preferensi UI di localStorage, sinkron antar-komponen & tab (bukan untuk token/data pribadi) |
| `useMediaQuery` / `useIsMobile`              | Responsif dari JS                                                                            |
| `useCopyToClipboard`                         | Salin teks + status `copied`                                                                 |

**Lib** (`src/shared/lib/`)

| Fungsi                                      | Kegunaan                                                                                   |
| ------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `notify.success/info/warning/error/promise` | Toast standar; `notify.error(err)` menerjemahkan `ApiError` dan menampilkan kode referensi |
| `errorMessage(err)`                         | Pesan error yang aman ditampilkan (401/403/5xx/jaringan/RFC 7807)                          |
| `useZodForm(schema)`                        | `useForm` + validasi Zod, tipe dari skema                                                  |
| `applyServerErrors(form, err)`              | Pasang error validasi backend (`errors[{field,message}]`) ke field form                    |
| `formatNumber/Decimal/Percent`              | Format angka Indonesia                                                                     |

**Error mutation otomatis jadi toast.** `QueryClient` di `App.tsx` menampilkan error setiap
`useMutation`. Bila error ditangani sendiri (mis. dipetakan ke form), pakai
`useMutation({ ..., meta: { silentError: true } })`.

Pola halaman daftar (CRUD) yang disarankan (contoh nyata: `src/features/users/UsersPage.tsx`):

```tsx
const list = useListParams({ defaultSort: 'name,asc', filters: ['status'] as const })
const query = useQuery({
  queryKey: ['faculties', list.query],
  queryFn: () => fetchFaculties(list.query),
  placeholderData: keepPreviousData,
})
// Filter baru dikirim ke backend saat tombol Cari ditekan (atau Enter), bukan saat dipilih.
const filters = useListFilterForm(
  list,
  { q: '', status: '' },
  { onUnchanged: () => query.refetch() },
)
return (
  <>
    <PageHeader title="Fakultas" actions={<Button>Tambah</Button>} />
    <FilterBar onSubmit={filters.apply} onReset={filters.reset} canReset={filters.canReset}>
      <TextField control={filters.control} name="q" label="Kata kunci" icon={Search} />
      <SelectField
        control={filters.control}
        name="status"
        label="Status"
        allLabel="Semua status"
        options={STATUS}
      />
    </FilterBar>
    <DataTable
      caption="Daftar fakultas"
      columns={columns}
      getRowId={(r) => r.id}
      rows={query.data?.items}
      totalItems={query.data?.totalItems}
      page={list.page}
      size={list.size}
      sort={list.sort}
      onPageChange={list.setPage}
      onSizeChange={list.setSize}
      onSortChange={list.setSort}
      isLoading={query.isPending}
      isFetching={query.isFetching}
      error={query.error}
      onRetry={query.refetch}
    />
  </>
)
```

Catatan: dokumen 08 menyebut TanStack Table. Versi terbarunya (v9) mengganti API secara besar,
dan untuk data yang dipaginasi/di-sort di server cukup `DataTable` ringan ini. Pertimbangkan
TanStack Table bila nanti butuh fitur seperti pilih banyak baris atau atur kolom.

## Komponen UI (shadcn/ui)

Konfigurasi ada di `components.json` (style `radix-nova`, ikon `lucide-react`). Komponen disalin
ke `src/shared/ui/` dan boleh diubah. Tambah komponen dengan:

```bash
pnpm dlx shadcn@latest add data-table   # contoh
pnpm dlx shadcn@latest add button --diff  # lihat perubahan upstream
```

Sudah terpasang: accordion, alert, alert-dialog, avatar, badge, breadcrumb, button,
button-group, calendar, card, chart, checkbox, collapsible, command, dialog, dropdown-menu, empty,
field, input, input-group, kbd, label, pagination, popover, progress, radio-group, scroll-area,
select, separator, sheet, sidebar, skeleton, sonner (toast), spinner, switch, table, tabs,
textarea, toggle, toggle-group, tooltip. `TooltipProvider`, `Toaster`, dan `ConfirmProvider` sudah
dipasang di `app/App.tsx`.

Folder `src/shared/ui`, `src/shared/hooks/use-mobile.ts`, dan `src/shared/lib/utils.ts`
dikecualikan dari Prettier agar tetap sama dengan upstream shadcn. Satu perubahan lokal yang
disengaja: `chart.tsx` memformat angka tooltip dengan `toLocaleString("id-ID")`.

Tema kampus (`src/index.css`):

| Dari profil kampus        | Token shadcn                                              | Dipakai untuk                   |
| ------------------------- | --------------------------------------------------------- | ------------------------------- |
| `theme.primary`           | `--primary`, `--ring`, `--sidebar-primary`                | tombol utama, fokus, menu aktif |
| `theme.primaryForeground` | `--primary-foreground`, `--sidebar-primary-foreground`    | teks di atas primary            |
| `theme.accent`            | `--brand-accent` (`bg-brand-accent`, `text-brand-accent`) | aksen brand                     |

Dari warna primary diturunkan otomatis `--brand-text` (teks/ikon brand; di mode gelap dicerahkan
agar terbaca) dan `--brand-soft` (latar tipis untuk menu aktif/hover).

Warna chart: `--chart-1..5` adalah palet kategorikal yang sudah divalidasi aman untuk buta warna
(terang & gelap). Pakai berurutan dan jangan diputar. Di mode terang beberapa slot kontrasnya
< 3:1, jadi chart kategorikal wajib menampilkan label + angka. Warna status (`status-good`,
`status-warning`, `status-critical`) hanya untuk makna status dan selalu disertai ikon + label.

`--accent` milik shadcn sengaja tidak diubah. Token itu warna latar hover/selected yang netral
(menu, dropdown, tabel), bukan warna aksen brand. Token lain (background, border, muted) juga
tetap netral.

## Deploy ke Vercel

Konfigurasi ada di `vercel.json`. Hubungkan repo ini ke project Vercel (preset Vite); branch
produksi `main`.

| Aturan                                                                  | Fungsi                                                                                                                                                                                                        |
| ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `routes`: `/api/*` → `https://siakad-api.43-156-248-133.sslip.io/api/*` | Proxy ke backend di VPS. Browser tetap memanggil `/api` di domain Vercel (same-origin), jadi cookie refresh (`SameSite=Strict`, path `/api/v1/auth`) tetap bekerja dan tidak perlu CORS                       |
| `transforms` header `x-siakad-proxy-secret`                             | Bukti bahwa request datang lewat Vercel. Hanya request dengan secret ini yang IP pengunjungnya (`X-Real-IP`) dipercaya Caddy di VPS, sehingga rate limit login dan audit log memakai IP asli, bukan IP Vercel |
| `rewrites` selain `/api/*` → `/index.html`                              | Fallback SPA (React Router)                                                                                                                                                                                   |
| `headers`                                                               | Cache 1 tahun untuk `/assets/*` (nama file ber-hash) dan header keamanan dasar                                                                                                                                |

Environment variable di project Vercel (Settings → Environment Variables, untuk Production dan Preview):

| Variabel                       | Nilai                                                                                |
| ------------------------------ | ------------------------------------------------------------------------------------ |
| `ENABLE_EXPERIMENTAL_COREPACK` | `1` — agar Vercel memakai pnpm sesuai `packageManager` (pnpm 11)                     |
| `SIAKAD_PROXY_SECRET`          | sama dengan secret di Caddy VPS (`/etc/caddy/siakad-vercel.caddy`); jangan di-commit |

Node mengikuti `engines.node` (22.x). Domain produksi: `https://siakad-frontend-seven.vercel.app`
(sudah dipakai `FRONTEND_BASE_URL` backend untuk tautan di email). Deployment Preview juga memakai API
produksi.

## Struktur

```
src/
├── app/        bootstrap, router, provider, profil & tema kampus
├── features/   per fitur: auth, account, users, roles, academic (fakultas/prodi, dosen,
│               mahasiswa), student (halaman swalayan mahasiswa), ...
└── shared/
    ├── api/    klien + schema.d.ts hasil generate OpenAPI
    ├── ui/     komponen shadcn
    ├── hooks/  hook shadcn/umum
    ├── lib/    utils (cn), helper
    └── i18n/
```

## Perintah

| Perintah                                      | Fungsi                                                                     |
| --------------------------------------------- | -------------------------------------------------------------------------- |
| `pnpm dev`                                    | dev server + proxy `/api` ke `localhost:8080`                              |
| `pnpm gen:api`                                | generate ulang `src/shared/api/schema.d.ts` dari backend yang sedang jalan |
| `pnpm lint` / `pnpm format`                   | oxlint / Prettier                                                          |
| `pnpm typecheck` / `pnpm test` / `pnpm build` |                                                                            |

Catatan: proyek memakai TypeScript 7. `openapi-typescript` masih butuh compiler API TypeScript 5,
jadi `pnpm gen:api` menjalankannya lewat `pnpm dlx` bersama `typescript@5.9.3` (terpisah dari
TypeScript proyek).
