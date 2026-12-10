import { useNavigate } from 'react-router'
import { z } from 'zod'
import { useAuth } from '@/app/auth/useAuth'
import { passwordError } from '@/features/auth/passwordPolicy'
import { selfServiceChecker, usePermissions, useRoles } from '@/features/roles/api'
import { generateTemporaryPassword, useCreateUser } from '@/features/users/api'
import { TemporaryPasswordInput } from '@/features/users/components'
import { roleOptions } from '@/features/users/roleOptions'
import { CheckboxGroupField } from '@/shared/components/checkbox-group-field'
import { FormDialog, FormDialogForm } from '@/shared/components/form-dialog'
import { FormField } from '@/shared/components/form-field'
import { TextField } from '@/shared/components/text-field'
import { optionalEmail, USERNAME_HINT, USERNAME_PATTERN } from '@/features/users/schema'
import { applyServerErrors, useZodForm } from '@/shared/lib/form'
import { notify } from '@/shared/lib/notify'

const schema = z
  .object({
    username: z.string().trim().regex(USERNAME_PATTERN, USERNAME_HINT),
    fullName: z.string().trim().min(1, 'Wajib diisi').max(150, 'Maksimal 150 karakter'),
    email: optionalEmail,
    password: z.string(),
    roleIds: z.array(z.string()),
  })
  .superRefine((v, ctx) => {
    const err = passwordError(v.password, v.username)
    if (err) ctx.addIssue({ code: 'custom', path: ['password'], message: err })
  })

export function CreateUserDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Tambah pengguna"
      description="Pengguna baru masuk dengan kata sandi sementara dan wajib menggantinya saat login pertama."
    >
      <CreateUserForm onDone={() => onOpenChange(false)} />
    </FormDialog>
  )
}

function CreateUserForm({ onDone }: { onDone: () => void }) {
  const { hasPermission, hasRole } = useAuth()
  const canReadRoles = hasPermission('role:read')
  const roles = useRoles(canReadRoles)
  const permissions = usePermissions(canReadRoles)
  const navigate = useNavigate()
  const create = useCreateUser()

  const form = useZodForm(schema, {
    defaultValues: {
      username: '',
      fullName: '',
      email: '',
      password: generateTemporaryPassword(),
      roleIds: [],
    },
  })

  const onSubmit = form.handleSubmit(async (v) => {
    try {
      const user = await create.mutateAsync({
        username: v.username,
        fullName: v.fullName,
        email: v.email === '' ? null : v.email,
        password: v.password,
        roleIds: v.roleIds,
      })
      notify.success(`Pengguna ${user.fullName} dibuat`, {
        description:
          'Sampaikan kata sandi sementara kepada pengguna. Ia wajib menggantinya saat login pertama.',
        duration: 8000,
      })
      onDone()
      navigate(`/pengguna/${user.id}`)
    } catch (err) {
      if (!applyServerErrors(form, err)) notify.error(err)
    }
  })

  return (
    <FormDialogForm onSubmit={onSubmit} submitLabel="Tambah pengguna" pending={create.isPending}>
      <TextField
        control={form.control}
        name="username"
        label="Username"
        description="Boleh NIM/NIP. Dipakai untuk login."
        autoComplete="off"
        autoFocus
      />
      <TextField control={form.control} name="fullName" label="Nama lengkap" autoComplete="off" />
      <TextField
        control={form.control}
        name="email"
        label="Email (opsional)"
        type="email"
        description="Diperlukan agar pengguna bisa memakai fitur lupa kata sandi."
        autoComplete="off"
      />
      <FormField
        control={form.control}
        name="password"
        label="Kata sandi sementara"
        description="Salin dan sampaikan kepada pengguna lewat jalur yang aman."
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
      {canReadRoles && (
        <CheckboxGroupField
          control={form.control}
          name="roleIds"
          label="Peran"
          variant="card"
          loading={roles.isPending}
          emptyText="Belum ada peran."
          options={roleOptions(roles.data, {
            isSuperAdmin: hasRole('SUPER_ADMIN'),
            hasPermission,
            isSelfService: selfServiceChecker(permissions.data),
          })}
        />
      )}
    </FormDialogForm>
  )
}
