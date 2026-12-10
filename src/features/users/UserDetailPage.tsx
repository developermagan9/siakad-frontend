import { ArrowLeft, Info, LockOpen, LogOut, UserCheck, UserX } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { z } from 'zod'
import { useAuth } from '@/app/auth/useAuth'
import { SessionList } from '@/features/account/SessionList'
import { selfServiceChecker, usePermissions, useRoles } from '@/features/roles/api'
import {
  useRevokeUserSessions,
  useSetUserRoles,
  useSetUserStatus,
  useUnlockUser,
  useUpdateUser,
  useUser,
  useUserSessions,
  type UserDetail,
} from '@/features/users/api'
import { optionalEmail, USERNAME_HINT, USERNAME_PATTERN } from '@/features/users/schema'
import { UserStatusBadges } from '@/features/users/components'
import { roleOptions } from '@/features/users/roleOptions'
import { ResetPasswordDialog } from '@/features/users/ResetPasswordDialog'
import { ApiError } from '@/shared/api/client'
import { ActionButton } from '@/shared/components/action-button'
import { CheckboxGroup } from '@/shared/components/checkbox-group'
import { DescriptionList } from '@/shared/components/description-list'
import { ErrorState } from '@/shared/components/error-state'
import { LoadingButton } from '@/shared/components/loading-button'
import { PageHeader } from '@/shared/components/page-header'
import { SectionCard } from '@/shared/components/section-card'
import { TextField } from '@/shared/components/text-field'
import { formatDateTime, formatRelative } from '@/shared/lib/format'
import { applyServerErrors, useZodForm } from '@/shared/lib/form'
import { notify } from '@/shared/lib/notify'
import { Alert, AlertDescription } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { FieldGroup } from '@/shared/ui/field'
import { Skeleton } from '@/shared/ui/skeleton'

export function UserDetailPage() {
  const { id = '' } = useParams()
  const user = useUser(id)

  return (
    <div className="space-y-5 md:space-y-6">
      <Button asChild variant="ghost" size="sm" className="-ml-2">
        <Link to="/pengguna">
          <ArrowLeft />
          Daftar pengguna
        </Link>
      </Button>
      {user.isPending ? (
        <div className="space-y-4">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
      ) : user.error ? (
        <ErrorState
          error={user.error}
          title={
            user.error instanceof ApiError && user.error.status === 404
              ? 'Pengguna tidak ditemukan'
              : undefined
          }
          onRetry={() => void user.refetch()}
        />
      ) : (
        <UserDetailContent user={user.data} />
      )}
    </div>
  )
}

function UserDetailContent({ user }: { user: UserDetail }) {
  const auth = useAuth()
  const actorIsSuper = auth.hasRole('SUPER_ADMIN')
  const canWrite = auth.hasPermission('user:write')
  const canReadRoles = auth.hasPermission('role:read')
  const isSelf = auth.user?.id === user.id
  const targetIsSuper = user.roles.some((r) => r.code === 'SUPER_ADMIN')
  const protectedTarget = targetIsSuper && !actorIsSuper
  const canEdit = canWrite && !protectedTarget
  const canManage = canEdit && !isSelf

  return (
    <>
      <PageHeader
        title={user.fullName}
        description={user.username}
        actions={<UserStatusBadges user={user} />}
      />

      {(protectedTarget || (isSelf && canWrite) || !canWrite) && (
        <Alert>
          <Info className="size-4" />
          <AlertDescription>
            {protectedTarget
              ? 'Akun Super Admin hanya dapat diubah oleh Super Admin.'
              : isSelf && canWrite
                ? 'Ini akun Anda. Peran, status, kata sandi, dan sesi akun sendiri dikelola lewat menu Akun & Keamanan.'
                : 'Anda hanya memiliki izin melihat data pengguna.'}
          </AlertDescription>
        </Alert>
      )}

      <div className="grid gap-4 @5xl/main:grid-cols-2 @5xl/main:gap-6">
        <div className="space-y-4 @5xl/main:space-y-6">
          <ProfileCard key={`profile-${user.version}`} user={user} editable={canEdit} />
          {canReadRoles && (
            <RolesCard key={`roles-${user.version}`} user={user} editable={canManage} />
          )}
        </div>
        <div className="space-y-4 @5xl/main:space-y-6">
          <SecurityCard user={user} canManage={canManage} canUnlock={canEdit} />
          <SessionsCard user={user} canManage={canManage} />
        </div>
      </div>
    </>
  )
}

const profileSchema = z.object({
  username: z.string().trim().regex(USERNAME_PATTERN, USERNAME_HINT),
  fullName: z.string().trim().min(1, 'Wajib diisi').max(150, 'Maksimal 150 karakter'),
  email: optionalEmail,
})

function ProfileCard({ user, editable }: { user: UserDetail; editable: boolean }) {
  const update = useUpdateUser()
  const form = useZodForm(profileSchema, {
    defaultValues: { username: user.username, fullName: user.fullName, email: user.email ?? '' },
  })

  const onSubmit = form.handleSubmit(async (v) => {
    try {
      await update.mutateAsync({
        id: user.id,
        body: {
          username: v.username,
          fullName: v.fullName,
          email: v.email === '' ? null : v.email,
          version: user.version,
        },
      })
      notify.success('Data pengguna disimpan')
    } catch (err) {
      if (!applyServerErrors(form, err)) notify.error(err)
    }
  })

  return (
    <SectionCard title="Data pengguna" description="Username dipakai untuk login (boleh NIM/NIP).">
      <form noValidate onSubmit={onSubmit}>
        <FieldGroup>
          <TextField
            control={form.control}
            name="username"
            label="Username"
            disabled={!editable}
            autoComplete="off"
          />
          <TextField
            control={form.control}
            name="fullName"
            label="Nama lengkap"
            disabled={!editable}
            autoComplete="off"
          />
          <TextField
            control={form.control}
            name="email"
            label="Email"
            type="email"
            description="Diperlukan untuk fitur lupa kata sandi."
            disabled={!editable}
            autoComplete="off"
          />
          {editable && (
            <div>
              <LoadingButton
                type="submit"
                loading={update.isPending}
                loadingText="Menyimpan…"
                disabled={!form.formState.isDirty}
              >
                Simpan perubahan
              </LoadingButton>
            </div>
          )}
        </FieldGroup>
      </form>
    </SectionCard>
  )
}

function RolesCard({ user, editable }: { user: UserDetail; editable: boolean }) {
  const auth = useAuth()
  const roles = useRoles()
  const permissions = usePermissions()
  const setRoles = useSetUserRoles()
  const initial = user.roles.map((r) => r.id)
  const [selected, setSelected] = useState<string[]>(initial)
  const dirty = selected.length !== initial.length || selected.some((id) => !initial.includes(id))

  return (
    <SectionCard
      title="Peran"
      description="Izin pengguna adalah gabungan izin dari semua perannya. Perubahan langsung berlaku."
      contentClassName="space-y-4"
    >
      {roles.isPending ? (
        <Skeleton className="h-24 w-full" />
      ) : (
        <CheckboxGroup
          variant="card"
          value={selected}
          onChange={setSelected}
          disabled={!editable}
          options={roleOptions(roles.data, {
            isSuperAdmin: auth.hasRole('SUPER_ADMIN'),
            hasPermission: auth.hasPermission,
            isSelfService: selfServiceChecker(permissions.data),
          })}
        />
      )}
      {editable && (
        <ActionButton
          disabled={!dirty}
          successMessage="Peran disimpan"
          onAction={() => setRoles.mutateAsync({ id: user.id, roleIds: selected })}
        >
          Simpan peran
        </ActionButton>
      )}
    </SectionCard>
  )
}

function SecurityCard({
  user,
  canManage,
  canUnlock,
}: {
  user: UserDetail
  canManage: boolean
  canUnlock: boolean
}) {
  const setStatus = useSetUserStatus()
  const unlock = useUnlockUser()
  const active = user.status === 'ACTIVE'

  return (
    <SectionCard title="Status & keamanan" contentClassName="space-y-5">
      <DescriptionList
        labelWidth="11rem"
        items={[
          { label: 'Status', value: active ? 'Aktif' : 'Nonaktif (tidak bisa login)' },
          {
            label: 'Terkunci sampai',
            value: formatDateTime(user.lockedUntil),
            hidden: !user.locked,
          },
          {
            label: 'Login terakhir',
            value: user.lastLoginAt
              ? `${formatRelative(user.lastLoginAt)} (${formatDateTime(user.lastLoginAt)})`
              : 'Belum pernah',
          },
          {
            label: 'Kata sandi diubah',
            value: user.mustChangePassword
              ? 'Masih kata sandi sementara'
              : formatDateTime(user.passwordChangedAt),
          },
          { label: 'Dibuat', value: formatDateTime(user.createdAt) },
        ]}
      />
      <div className="flex flex-wrap gap-2">
        {canManage &&
          (active ? (
            <ActionButton
              variant="outline"
              confirm={{
                title: `Nonaktifkan ${user.fullName}?`,
                description:
                  'Pengguna langsung keluar dari semua perangkat dan tidak bisa login sampai diaktifkan kembali.',
                confirmText: 'Nonaktifkan',
                destructive: true,
              }}
              successMessage="Pengguna dinonaktifkan"
              onAction={() => setStatus.mutateAsync({ id: user.id, status: 'DISABLED' })}
            >
              <UserX />
              Nonaktifkan
            </ActionButton>
          ) : (
            <ActionButton
              variant="outline"
              successMessage="Pengguna diaktifkan"
              onAction={() => setStatus.mutateAsync({ id: user.id, status: 'ACTIVE' })}
            >
              <UserCheck />
              Aktifkan
            </ActionButton>
          ))}
        {canUnlock && user.locked && (
          <ActionButton
            variant="outline"
            successMessage="Kunci akun dibuka"
            onAction={() => unlock.mutateAsync(user.id)}
          >
            <LockOpen />
            Buka kunci
          </ActionButton>
        )}
        {canManage && <ResetPasswordDialog user={user} disabled={!active} />}
      </div>
    </SectionCard>
  )
}

function SessionsCard({ user, canManage }: { user: UserDetail; canManage: boolean }) {
  const sessions = useUserSessions(user.id)
  const revoke = useRevokeUserSessions()
  const count = sessions.data?.length ?? 0

  return (
    <SectionCard
      title="Sesi aktif"
      description="Perangkat tempat pengguna sedang masuk."
      action={
        canManage &&
        count > 0 && (
          <ActionButton
            variant="outline"
            size="sm"
            confirm={{
              title: 'Paksa keluar dari semua perangkat?',
              description: `${count} sesi milik ${user.fullName} akan langsung diakhiri.`,
              confirmText: 'Paksa keluar',
              destructive: true,
            }}
            onAction={async () => {
              const res = await revoke.mutateAsync(user.id)
              notify.success(`${res.revoked} sesi diakhiri`)
            }}
          >
            <LogOut />
            Paksa keluar
          </ActionButton>
        )
      }
    >
      {sessions.isPending ? (
        <Skeleton className="h-14 w-full" />
      ) : sessions.error ? (
        <ErrorState error={sessions.error} onRetry={() => void sessions.refetch()} />
      ) : (
        <SessionList sessions={sessions.data} />
      )}
    </SectionCard>
  )
}
