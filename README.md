# siakad-frontend

Aplikasi web **SIAKAD (Sistem Informasi Akademik) Universitas Sanata Dharma**.

Project ini terdiri dari tiga repositori: **siakad-backend** (API), **siakad-frontend** (aplikasi
web), dan **siakad-migrations** (skema database).

## Cakupan

- **Masuk & keamanan akun**: login, lupa dan reset kata sandi, wajib ganti kata sandi sementara,
  profil, serta daftar sesi aktif per perangkat.
- **Manajemen pengguna**: pencarian dan filter, pengaturan peran, aktif/nonaktif, buka kunci akun,
  reset kata sandi, dan paksa keluar dari semua perangkat.
- **Peran & izin**: membuat dan mengatur peran beserta izinnya.

Menu dan halaman menyesuaikan izin pengguna. Modul akademik menyusul.

## Teknologi

React 19 · TypeScript · Vite · Tailwind CSS 4 · shadcn/ui · TanStack Query · React Router · React
Hook Form + Zod

## Prinsip

- Tipe API di-generate dari OpenAPI backend, sehingga perubahan kontrak langsung terdeteksi.
- Access token hanya disimpan di memori; refresh token di cookie HttpOnly.
- Komponen form, dialog, filter, dan tabel bersama agar tampilan dan perilaku konsisten.

Panduan pengembangan: [DEVELOPMENT.md](DEVELOPMENT.md).
