import { useMutation } from '@tanstack/react-query'
import { z } from 'zod'
import { PasswordRequirements } from '@/features/auth/components/PasswordRequirements'
import { passwordError } from '@/features/auth/passwordPolicy'
import { api, unwrap } from '@/shared/api/client'
import { PasswordField } from '@/shared/components/password-field'
import { LoadingButton } from '@/shared/components/loading-button'
import { applyServerErrors, useZodForm } from '@/shared/lib/form'
import { notify } from '@/shared/lib/notify'
import { FieldGroup } from '@/shared/ui/field'

function schema(username: string) {
  return z
    .object({
      currentPassword: z.string().min(1, 'Wajib diisi'),
      newPassword: z.string(),
      confirmPassword: z.string(),
    })
    .superRefine((v, ctx) => {
      const err = passwordError(v.newPassword, username)
      if (err) ctx.addIssue({ code: 'custom', path: ['newPassword'], message: err })
      else if (v.newPassword === v.currentPassword) {
        ctx.addIssue({
          code: 'custom',
          path: ['newPassword'],
          message: 'Kata sandi baru harus berbeda dari kata sandi saat ini.',
        })
      }
      if (v.confirmPassword !== v.newPassword) {
        ctx.addIssue({
          code: 'custom',
          path: ['confirmPassword'],
          message: 'Konfirmasi tidak sama.',
        })
      }
    })
}

/**
 * Form ganti kata sandi sendiri (`POST /me/password`). Sesi di perangkat lain diakhiri oleh backend;
 * sesi ini tetap masuk.
 */
export function ChangePasswordForm({
  username,
  currentLabel = 'Kata sandi saat ini',
  submitLabel = 'Simpan kata sandi baru',
  onSuccess,
}: {
  username: string
  currentLabel?: string
  submitLabel?: string
  onSuccess: () => void | Promise<void>
}) {
  const form = useZodForm(schema(username), {
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  })
  const newPassword = form.watch('newPassword')

  const mutation = useMutation({
    meta: { silentError: true },
    mutationFn: (values: { currentPassword: string; newPassword: string }) =>
      unwrap(api.POST('/api/v1/me/password', { body: values })),
    onSuccess: async () => {
      form.reset()
      await onSuccess()
    },
    onError: (err) => {
      if (!applyServerErrors(form, err)) notify.error(err)
    },
  })

  return (
    <form
      noValidate
      onSubmit={form.handleSubmit(({ currentPassword, newPassword }) =>
        mutation.mutate({ currentPassword, newPassword }),
      )}
    >
      <FieldGroup>
        {/* Bantu password manager mengaitkan kata sandi dengan akun yang benar. */}
        <input
          type="text"
          name="username"
          autoComplete="username"
          value={username}
          readOnly
          hidden
        />
        <PasswordField control={form.control} name="currentPassword" label={currentLabel} />
        <PasswordField
          control={form.control}
          name="newPassword"
          label="Kata sandi baru"
          autoComplete="new-password"
          description={<PasswordRequirements password={newPassword} username={username} />}
        />
        <PasswordField
          control={form.control}
          name="confirmPassword"
          label="Ulangi kata sandi baru"
          autoComplete="new-password"
        />
        <LoadingButton type="submit" loading={mutation.isPending} loadingText="Menyimpan…">
          {submitLabel}
        </LoadingButton>
      </FieldGroup>
    </form>
  )
}
