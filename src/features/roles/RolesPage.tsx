import { Pencil, Plus, ShieldCheck, Trash2, Users } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { useAuth } from '@/app/auth/useAuth'
import {
  SUPER_ADMIN,
  useDeleteRole,
  usePermissions,
  useRoles,
  type Role,
} from '@/features/roles/api'
import { RoleFormDialog } from '@/features/roles/RoleFormDialog'
import { EmptyState } from '@/shared/components/empty-state'
import { ErrorState } from '@/shared/components/error-state'
import { PageHeader } from '@/shared/components/page-header'
import { RowActions } from '@/shared/components/row-actions'
import { notify } from '@/shared/lib/notify'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shared/ui/card'
import { Skeleton } from '@/shared/ui/skeleton'

export function RolesPage() {
  const { hasPermission } = useAuth()
  const canWrite = hasPermission('role:write')
  const roles = useRoles()
  const permissions = usePermissions()
  const remove = useDeleteRole()
  const [dialog, setDialog] = useState<{ open: boolean; role?: Role }>({ open: false })
  const describe = (code: string) =>
    permissions.data?.find((p) => p.code === code)?.description ?? code

  return (
    <div className="space-y-5 md:space-y-6">
      <PageHeader
        title="Peran & Izin"
        description="Peran adalah kumpulan izin. Izin pengguna = gabungan izin dari semua perannya."
        actions={
          canWrite && (
            <Button onClick={() => setDialog({ open: true })}>
              <Plus />
              Tambah peran
            </Button>
          )
        }
      />

      {roles.isPending ? (
        <div className="grid gap-4 @3xl/main:grid-cols-2 @6xl/main:grid-cols-3">
          {Array.from({ length: 3 }, (_, i) => (
            <Skeleton key={i} className="h-48 rounded-xl" />
          ))}
        </div>
      ) : roles.error ? (
        <ErrorState error={roles.error} onRetry={() => void roles.refetch()} />
      ) : roles.data.length === 0 ? (
        <EmptyState icon={ShieldCheck} title="Belum ada peran" />
      ) : (
        <div className="grid gap-4 @3xl/main:grid-cols-2 @6xl/main:grid-cols-3 @5xl/main:gap-6">
          {roles.data.map((role) => (
            <Card key={role.id}>
              <CardHeader>
                <CardTitle className="flex flex-wrap items-center gap-2">
                  {role.name}
                  {role.builtin && <Badge variant="secondary">Bawaan</Badge>}
                </CardTitle>
                <CardDescription className="font-mono text-xs">{role.code}</CardDescription>
                {canWrite && role.code !== SUPER_ADMIN && (
                  <CardAction>
                    <RowActions
                      label={role.name}
                      actions={[
                        {
                          label: 'Ubah',
                          icon: Pencil,
                          onSelect: () => setDialog({ open: true, role }),
                        },
                        {
                          label: 'Hapus',
                          icon: Trash2,
                          destructive: true,
                          // Peran bawaan dipakai sistem (mis. akun mahasiswa) → hanya bisa diubah izinnya.
                          hidden: role.builtin,
                          disabled: role.userCount > 0,
                          confirm: {
                            title: `Hapus peran ${role.name}?`,
                            description: 'Peran yang dihapus tidak dapat dikembalikan.',
                            confirmText: 'Hapus',
                            destructive: true,
                          },
                          onSelect: async () => {
                            try {
                              await remove.mutateAsync(role.id)
                              notify.success(`Peran ${role.name} dihapus`)
                            } catch (err) {
                              notify.error(err)
                            }
                          },
                        },
                      ]}
                    />
                  </CardAction>
                )}
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                {role.description && <p className="text-muted-foreground">{role.description}</p>}
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    Izin ({role.code === SUPER_ADMIN ? 'semua' : role.permissions.length})
                  </p>
                  {role.code === SUPER_ADMIN ? (
                    <p>Seluruh izin, termasuk izin modul yang ditambahkan nanti.</p>
                  ) : role.permissions.length === 0 ? (
                    <p className="text-muted-foreground">Belum ada izin.</p>
                  ) : (
                    <ul className="flex flex-wrap gap-1">
                      {role.permissions.map((code) => (
                        <li key={code}>
                          <Badge variant="outline" title={describe(code)} className="font-mono">
                            {code}
                          </Badge>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <Link
                  to={`/pengguna?roleId=${role.id}`}
                  className="inline-flex items-center gap-1.5 text-brand underline-offset-4 hover:underline"
                >
                  <Users className="size-4" aria-hidden />
                  {role.userCount} pengguna
                </Link>
                {canWrite && !role.builtin && role.userCount > 0 && (
                  <p className="text-xs text-muted-foreground">
                    Lepaskan peran dari semua pengguna sebelum menghapus.
                  </p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {canWrite && (
        <RoleFormDialog
          open={dialog.open}
          role={dialog.role}
          onOpenChange={(open) => setDialog((d) => ({ ...d, open }))}
        />
      )}
    </div>
  )
}
