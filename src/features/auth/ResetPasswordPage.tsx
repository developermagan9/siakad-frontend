import { useMutation } from '@tanstack/react-query'
import { CircleCheck, TriangleAlert } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { z } from 'zod'
import { AuthCardLayout } from '@/features/auth/components/AuthCardLayout'
import { PasswordRequirements } from '@/features/auth/components/PasswordRequirements'
import { passwordError } from '@/features/auth/passwordPolicy'
import { api, ApiError, unwrap } from '@/shared/api/client'
import { LoadingButton } from '@/shared/components/loading-button'
import { PasswordField } from '@/shared/components/password-field'
import { applyServerErrors, useZodForm } from '@/shared/lib/form'
import { notify } from '@/shared/lib/notify'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { FieldGroup } from '@/shared/ui/field'

const schema = z
  .object({ newPassword: z.string(), confirmPassword: z.string() })
  .superRefine((v, ctx) => {
    const err = passwordError(v.newPassword)
    if (err) ctx.addIssue({ code: 'custom', path: ['newPassword'], message: err })
    if (v.confirmPassword !== v.newPassword) {
      ctx.addIssue({ code: 'custom', path: ['confirmPassword'], message: 'Konfirmasi tidak sama.' })
    }
  })

/** Token dibaca sekali lalu dihapus dari address bar agar tidak tersimpan di riwayat browser. */
function useResetToken() {
  const [token] = useState(() => new URLSearchParams(window.location.search).get('token') ?? '')
  useEffect(() => {
    if (window.location.search) window.history.replaceState(null, '', window.location.pathname)
  }, [])
  return token
}

export function ResetPasswordPage() {
  const token = useResetToken()
  const form = useZodForm(schema, { defaultValues: { newPassword: '', confirmPassword: '' } })
  const newPassword = form.watch('newPassword')
  const mutation = useMutation({
    meta: { silentError: true },
    mutationFn: (newPw: string) =>
      unwrap(api.POST('/api/v1/auth/password/reset', { body: { token, newPassword: newPw } })),
    onError: (err) => {
      if (!applyServerErrors(form, err) && !isInvalidToken(err)) notify.error(err)
    },
  })

  const footer = (
    <Link to="/login" className="font-medium text-brand underline-offset-4 hover:underline">
      Kembali ke halaman masuk
    </Link>
  )

  if (!token || isInvalidToken(mutation.error)) {
    return (
      <AuthCardLayout title="Tautan tidak valid" footer={footer}>
        <Alert variant="destructive">
          <TriangleAlert className="size-4" />
          <AlertTitle>Tautan reset tidak dapat dipakai</AlertTitle>
          <AlertDescription>
            Tautan sudah kedaluwarsa, sudah pernah dipakai, atau tidak lengkap. Minta tautan baru.
          </AlertDescription>
        </Alert>
        <Button asChild className="w-full">
          <Link to="/lupa-password">Minta tautan baru</Link>
        </Button>
      </AuthCardLayout>
    )
  }

  if (mutation.isSuccess) {
    return (
      <AuthCardLayout title="Kata sandi diperbarui">
        <Alert>
          <CircleCheck className="size-4" />
          <AlertTitle>Berhasil</AlertTitle>
          <AlertDescription>
            {mutation.data.message} Semua sesi lama di perangkat lain telah diakhiri.
          </AlertDescription>
        </Alert>
        <Button asChild className="w-full">
          <Link to="/login">Masuk sekarang</Link>
        </Button>
      </AuthCardLayout>
    )
  }

  return (
    <AuthCardLayout
      title="Buat kata sandi baru"
      description="Kata sandi baru berlaku untuk akun Anda segera setelah disimpan."
      footer={footer}
    >
      <form noValidate onSubmit={form.handleSubmit((v) => mutation.mutate(v.newPassword))}>
        <FieldGroup>
          <PasswordField
            control={form.control}
            name="newPassword"
            label="Kata sandi baru"
            autoComplete="new-password"
            autoFocus
            description={<PasswordRequirements password={newPassword} />}
          />
          <PasswordField
            control={form.control}
            name="confirmPassword"
            label="Ulangi kata sandi baru"
            autoComplete="new-password"
          />
          <LoadingButton type="submit" loading={mutation.isPending} loadingText="Menyimpan…">
            Simpan kata sandi
          </LoadingButton>
        </FieldGroup>
      </form>
    </AuthCardLayout>
  )
}

function isInvalidToken(err: unknown) {
  return err instanceof ApiError && err.code === 'AUTH_RESET_TOKEN_INVALID'
}
