import { z } from 'zod'
import { useAuth } from '@/app/auth/useAuth'
import { useCreateRole, usePermissions, useUpdateRole, type Role } from '@/features/roles/api'
import { CheckboxGroupField } from '@/shared/components/checkbox-group-field'
import { FormDialog, FormDialogForm } from '@/shared/components/form-dialog'
import { TextareaField } from '@/shared/components/textarea-field'
import { TextField } from '@/shared/components/text-field'
import { applyServerErrors, useZodForm } from '@/shared/lib/form'
import { notify } from '@/shared/lib/notify'

const schema = z.object({
  code: z
    .string()
    .trim()
    .regex(
      /^[A-Z][A-Z0-9_]{1,49}$/,
      'Huruf kapital, angka, dan garis bawah; diawali huruf (contoh: ADMIN_PRODI).',
    ),
  name: z.string().trim().min(1, 'Wajib diisi').max(100, 'Maksimal 100 karakter'),
  description: z.string().trim().max(255, 'Maksimal 255 karakter'),
  permissions: z.array(z.string()),
})

/** Tambah (role = undefined) atau ubah peran (kustom maupun bawaan selain SUPER_ADMIN). */
export function RoleFormDialog({
  open,
  onOpenChange,
  role,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  role?: Role
}) {
  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      size="lg"
      title={role ? `Ubah peran ${role.name}` : 'Tambah peran'}
      description={
        role
          ? `Perubahan izin langsung berlaku untuk ${role.userCount} pengguna dengan peran ini.`
          : 'Peran adalah kumpulan izin. Berikan peran ke pengguna dari halaman Pengguna.'
      }
    >
      <RoleForm role={role} onDone={() => onOpenChange(false)} />
    </FormDialog>
  )
}

function RoleForm({ role, onDone }: { role?: Role; onDone: () => void }) {
  const { hasPermission } = useAuth()
  const permissions = usePermissions()
  const create = useCreateRole()
  const update = useUpdateRole()
  const form = useZodForm(schema, {
    defaultValues: {
      code: role?.code ?? '',
      name: role?.name ?? '',
      description: role?.description ?? '',
      permissions: role?.permissions ?? [],
    },
  })

  const onSubmit = form.handleSubmit(async (v) => {
    const description = v.description === '' ? null : v.description
    try {
      if (role) {
        await update.mutateAsync({
          id: role.id,
          body: { name: v.name, description, permissions: v.permissions, version: role.version },
        })
        notify.success('Peran disimpan')
      } else {
        await create.mutateAsync({
          code: v.code,
          name: v.name,
          description,
          permissions: v.permissions,
        })
        notify.success(`Peran ${v.name} dibuat`)
      }
      onDone()
    } catch (err) {
      if (!applyServerErrors(form, err)) notify.error(err)
    }
  })

  // Izin yang tidak dimiliki aktor tidak bisa diberikan/dicabut (aturan backend), kecuali izin
  // swalayan yang hanya membuka data milik pemegangnya sendiri.
  const permissionOptions = (permissions.data ?? []).map((p) => ({
    value: p.code,
    label: p.selfService ? `${p.description} · swalayan` : p.description,
    group: p.module,
    disabled: !p.selfService && !hasPermission(p.code),
    disabledReason: 'Anda tidak memiliki izin ini.',
  }))

  return (
    <FormDialogForm
      onSubmit={onSubmit}
      submitLabel={role ? 'Simpan perubahan' : 'Tambah peran'}
      pending={create.isPending || update.isPending}
    >
      <TextField
        control={form.control}
        name="code"
        label="Kode"
        description={role ? 'Kode tidak dapat diubah.' : 'Tidak dapat diubah setelah dibuat.'}
        disabled={!!role}
        autoFocus={!role}
        autoComplete="off"
        className="font-mono uppercase"
        transform={(v) => v.toUpperCase().replace(/\s+/g, '_')}
      />
      <TextField
        control={form.control}
        name="name"
        label="Nama peran"
        autoFocus={!!role}
        autoComplete="off"
      />
      <TextareaField
        control={form.control}
        name="description"
        label="Deskripsi (opsional)"
        rows={2}
      />
      <CheckboxGroupField
        control={form.control}
        name="permissions"
        label="Izin"
        showValue
        loading={permissions.isPending}
        options={permissionOptions}
      />
    </FormDialogForm>
  )
}
