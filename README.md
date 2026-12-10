# siakad-frontend

Web SIAKAD Universitas Sanata Dharma: React 19, TypeScript, Vite, Tailwind CSS 4, shadcn/ui,
TanStack Query.

## Menjalankan lokal

Backend harus sudah jalan (lihat siakad-backend).

```bash
pnpm install
pnpm dev   # http://localhost:5173 (akun awal: superadmin / Siakad2026)
```

## Perintah

```bash
pnpm test && pnpm typecheck && pnpm lint && pnpm format:check
pnpm build
pnpm gen:api   # tipe API dari OpenAPI backend
```

Komponen bersama dan konvensi: [DEVELOPMENT.md](DEVELOPMENT.md); katalog hidup di `/_dev/komponen`.
