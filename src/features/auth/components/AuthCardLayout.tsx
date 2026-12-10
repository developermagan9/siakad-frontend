import type { ReactNode } from 'react'
import { brand } from '@/app/config/brand'
import campusLogoImg from '@/assets/images/logo-image.png'

/** Kerangka halaman auth sederhana (lupa/reset/ganti kata sandi): logo, judul, dan isi. */
export function AuthCardLayout({
  title,
  description,
  children,
  footer,
}: {
  title: string
  description?: ReactNode
  children: ReactNode
  footer?: ReactNode
}) {
  return (
    <main className="flex min-h-svh items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-md space-y-6">
        <div className="flex justify-center">
          <div className="inline-flex dark:rounded-lg dark:bg-white/95 dark:px-3 dark:py-1.5">
            <img src={campusLogoImg} alt={brand.name} className="h-10 w-auto object-contain" />
          </div>
        </div>
        <section className="space-y-5 rounded-xl border bg-card p-6 shadow-sm sm:p-8">
          <div className="space-y-1.5">
            <h1 className="text-xl font-bold tracking-tight sm:text-2xl">{title}</h1>
            {description && <p className="text-sm text-muted-foreground">{description}</p>}
          </div>
          {children}
        </section>
        {footer && <div className="text-center text-sm text-muted-foreground">{footer}</div>}
      </div>
    </main>
  )
}
