import type { ReactNode } from 'react'

/**
 * Judul halaman standar: judul, deskripsi, dan tombol aksi di kanan (turun ke bawah di layar
 * kecil). `children` untuk konten tambahan di bawah judul, mis. breadcrumb atau tab.
 */
export function PageHeader({
  title,
  description,
  actions,
  children,
}: {
  title: ReactNode
  description?: ReactNode
  actions?: ReactNode
  children?: ReactNode
}) {
  return (
    <div className="space-y-3">
      {children}
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
        <div className="min-w-0 space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          {description && <p className="text-sm text-muted-foreground">{description}</p>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
    </div>
  )
}
