import { KeyRound } from 'lucide-react'
import { z } from 'zod'
import { passwordError } from '@/features/auth/passwordPolicy'
import {
  generateTemporaryPassword,
  useResetUserPassword,
  type UserDetail,
} from '@/features/users/api'
import { TemporaryPasswordInput } from '@/features/users/components'
import { FormDialog, FormDialogForm } from '@/shared/components/form-dialog'
import { FormField } from '@/shared/components/form-field'
import { useBoolean } from '@/shared/hooks/use-boolean'
import { applyServerErrors, useZodForm } from '@/shared/lib/form'
import { notify } from '@/shared/lib/notify'
import { Button } from '@/shared/ui/button'

/** Setel kata sandi sementara untuk pengguna lain (wajib diganti; semua sesinya diakhiri). */
export function ResetPasswordDialog({ user, disabled }: { user: UserDetail; disabled?: boolean }) {
  const dialog = useBoolean()
  return (
    <>
      <Button variant="outline" disabled={disabled} onClick={dialog.setTrue}>
        <KeyRound />
        Reset kata sandi
      </Button>
      <FormDialog
        open={dialog.value}
        onOpenChange={dialog.setValue}
        size="sm"
        title="Reset kata sandi"
        description={`${user.fullName} akan keluar dari semua perangkat dan wajib mengganti kata sandi sementara ini saat login berikutnya.`}
      >
        <ResetPasswordForm user={user} onDone={dialog.setFalse} />
      </FormDialog>
    </>
  )
}

function ResetPasswordForm({ user, onDone }: { user: UserDetail; onDone: () => void }) {
  const schema = z.object({ newPassword: z.string() }).superRefine((v, ctx) => {
    const err = passwordError(v.newPassword, user.username)
    if (err) ctx.addIssue({ code: 'custom', path: ['newPassword'], message: err })
  })
  const form = useZodForm(schema, { defaultValues: { newPassword: generateTemporaryPassword() } })
  const reset = useResetUserPassword()

  const onSubmit = form.handleSubmit(async ({ newPassword }) => {
    try {
      await reset.mutateAsync({ id: user.id, newPassword })
      notify.success('Kata sandi sementara disetel', {
        description: 'Sampaikan kepada pengguna lewat jalur yang aman.',
      })
      onDone()
    } catch (err) {
      if (!applyServerErrors(form, err)) notify.error(err)
    }
  })

  return (
    <FormDialogForm
      onSubmit={onSubmit}
      submitLabel="Setel kata sandi"
      pending={reset.isPending}
      destructive
    >
      <FormField
        control={form.control}
        name="newPassword"
        label="Kata sandi sementara"
        description="Salin sebelum menyimpan; kata sandi tidak ditampilkan lagi."
        render={({ field, fieldState }) => (
          <TemporaryPasswordInput
            id={field.id}
            value={field.value}
            onChange={field.onChange}
            onBlur={field.onBlur}
            invalid={fieldState.invalid}
          />
        )}
      />
    </FormDialogForm>
  )
}
