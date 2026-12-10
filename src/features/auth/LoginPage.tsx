import { useMutation } from '@tanstack/react-query'
import { AlertCircle } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { z } from 'zod'
import { useAuth } from '@/app/auth/useAuth'
import { brand } from '@/app/config/brand'
import campusBannerImg from '@/assets/images/login-image.png'
import campusLogoImg from '@/assets/images/logo-image.png'
import { resolveRedirectTarget } from '@/features/auth/redirect'
import { ApiError } from '@/shared/api/client'
import { LoadingButton } from '@/shared/components/loading-button'
import { PasswordField } from '@/shared/components/password-field'
import { TextField } from '@/shared/components/text-field'
import { t } from '@/shared/i18n'
import { applyServerErrors, useZodForm } from '@/shared/lib/form'
import { Alert, AlertDescription } from '@/shared/ui/alert'
import { FieldGroup } from '@/shared/ui/field'

const CURRENT_YEAR = new Date().getFullYear()

const loginSchema = z.object({
  username: z.string().trim().min(1, 'Username wajib diisi'),
  password: z.string().min(1, 'Kata sandi wajib diisi'),
})

function formatLoginError(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status >= 500) {
      return 'Server sedang bermasalah. Silakan coba beberapa saat lagi.'
    }
    return error.detail ?? error.message
  }
  if (error instanceof TypeError) {
    return 'Tidak dapat terhubung ke server. Periksa koneksi Anda.'
  }
  return 'Gagal masuk. Silakan coba lagi.'
}

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [submitError, setSubmitError] = useState<string | null>(null)

  const form = useZodForm(loginSchema, {
    defaultValues: {
      username: '',
      password: '',
    },
  })

  const loginMutation = useMutation({
    meta: { silentError: true },
    mutationFn: login,
    onSuccess: () => {
      setSubmitError(null)
      navigate(resolveRedirectTarget(searchParams.get('next')), { replace: true })
    },
    onError: (err) => {
      if (applyServerErrors(form, err)) {
        setSubmitError(null)
        return
      }
      setSubmitError(formatLoginError(err))
    },
  })

  const onSubmit = form.handleSubmit((values) => {
    setSubmitError(null)
    loginMutation.mutate(values)
  })

  return (
    <main className="grid min-h-svh w-full bg-background lg:grid-cols-2">
      {/* Bagian Kiri: Logo & Form Login */}
      <section className="flex flex-col justify-between bg-card px-6 py-8 sm:px-12 lg:px-16 xl:px-24">
        <div className="mx-auto w-full max-w-sm lg:mx-0">
          <div className="inline-flex dark:rounded-lg dark:bg-white/95 dark:px-3 dark:py-1.5">
            <img
              src={campusLogoImg}
              alt={brand.name}
              className="h-11 w-auto max-w-full object-contain sm:h-12"
            />
          </div>
        </div>

        <div className="mx-auto my-8 w-full max-w-sm space-y-6">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold tracking-wider text-brand uppercase">
              Sistem Informasi Akademik
            </p>
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Masuk ke SIAKAD
            </h1>
            <p className="text-sm text-muted-foreground">
              Masuk dengan username (NIM/NIP) atau email Anda.
            </p>
          </div>

          <form onSubmit={onSubmit} noValidate>
            <FieldGroup>
              <TextField
                control={form.control}
                name="username"
                label={t('auth.login.username')}
                placeholder={t('auth.login.usernamePlaceholder')}
                autoComplete="username"
                autoFocus
                className="h-10"
              />

              <PasswordField
                control={form.control}
                name="password"
                label={t('auth.login.password')}
                placeholder={t('auth.login.passwordPlaceholder')}
                className="h-10"
              />

              <div className="-mt-3 flex justify-end">
                <Link
                  to="/lupa-password"
                  className="text-sm font-medium text-brand underline-offset-4 hover:underline"
                >
                  Lupa kata sandi?
                </Link>
              </div>

              <LoadingButton
                type="submit"
                className="h-10 w-full"
                loading={loginMutation.isPending}
                loadingText={t('auth.login.submitting')}
              >
                {t('auth.login.submit')}
              </LoadingButton>

              {submitError && (
                <Alert variant="destructive">
                  <AlertCircle className="size-4" />
                  <AlertDescription>{submitError}</AlertDescription>
                </Alert>
              )}
            </FieldGroup>
          </form>
        </div>

        <footer className="mx-auto w-full max-w-sm text-xs text-muted-foreground lg:mx-0">
          © {CURRENT_YEAR} {brand.name} · {brand.appName}
        </footer>
      </section>

      {/* Bagian Kanan: Visual Kampus Full-Height (Desktop) */}
      <aside className="relative hidden overflow-hidden bg-muted lg:flex lg:flex-col lg:justify-end">
        <img
          src={campusBannerImg}
          alt={`Kampus ${brand.name}`}
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/15" />

        <div className="relative z-10 space-y-2 p-10 text-white xl:p-14">
          <span className="inline-flex items-center rounded-full bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur-sm">
            {brand.shortName} · Portal Akademik
          </span>
          <h2 className="text-2xl font-bold tracking-tight xl:text-3xl">{brand.name}</h2>
          <p className="max-w-md text-sm text-white/85">
            Pengelolaan data akademik, KRS, presensi, penilaian, dan layanan kampus dalam satu
            portal terpadu.
          </p>
        </div>
      </aside>
    </main>
  )
}
