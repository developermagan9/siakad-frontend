import { useMutation } from '@tanstack/react-query'
import { MailCheck } from 'lucide-react'
import { Link } from 'react-router'
import { z } from 'zod'
import { AuthCardLayout } from '@/features/auth/components/AuthCardLayout'
import { api, unwrap } from '@/shared/api/client'
import { LoadingButton } from '@/shared/components/loading-button'
import { TextField } from '@/shared/components/text-field'
import { applyServerErrors, useZodForm } from '@/shared/lib/form'
import { notify } from '@/shared/lib/notify'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/alert'
import { FieldGroup } from '@/shared/ui/field'

const schema = z.object({
  identity: z.string().trim().min(1, 'Wajib diisi').max(254, 'Maksimal 254 karakter'),
})

export function ForgotPasswordPage() {
  const form = useZodForm(schema, { defaultValues: { identity: '' } })
  const mutation = useMutation({
    meta: { silentError: true },
    mutationFn: (values: z.output<typeof schema>) =>
      unwrap(api.POST('/api/v1/auth/password/forgot', { body: values })),
    onError: (err) => {
      if (!applyServerErrors(form, err)) notify.error(err)
    },
  })

  return (
    <AuthCardLayout
      title="Lupa kata sandi"
      description="Masukkan username atau email akun Anda. Kami akan mengirim tautan untuk membuat kata sandi baru ke email yang terdaftar."
      footer={
        <Link to="/login" className="font-medium text-brand underline-offset-4 hover:underline">
          Kembali ke halaman masuk
        </Link>
      }
    >
      {mutation.isSuccess ? (
        <Alert>
          <MailCheck className="size-4" />
          <AlertTitle>Periksa email Anda</AlertTitle>
          <AlertDescription>
            {mutation.data.message} Tautan berlaku 30 menit dan hanya bisa dipakai sekali. Bila akun
            Anda tidak memiliki email, hubungi administrator.
          </AlertDescription>
        </Alert>
      ) : (
        <form noValidate onSubmit={form.handleSubmit((v) => mutation.mutate(v))}>
          <FieldGroup>
            <TextField
              control={form.control}
              name="identity"
              label="Username atau email"
              autoComplete="username"
              autoFocus
            />
            <LoadingButton type="submit" loading={mutation.isPending} loadingText="Mengirim…">
              Kirim tautan reset
            </LoadingButton>
          </FieldGroup>
        </form>
      )}
    </AuthCardLayout>
  )
}
