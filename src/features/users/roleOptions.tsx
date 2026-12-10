import { canAssignRole, type Role, type RoleActor } from '@/features/roles/api'
import type { Option } from '@/shared/components/types'

/**
 * Pilihan peran untuk CheckboxGroup. Peran yang memuat izin yang tidak dimiliki aktor dinonaktifkan
 * (backend juga menolaknya).
 */
export function roleOptions(roles: Role[] | undefined, actor: RoleActor): Option[] {
  return (roles ?? []).map((role) => ({
    value: role.id,
    label: (
      <>
        {role.name} <span className="font-normal text-muted-foreground">· {role.code}</span>
      </>
    ),
    description:
      role.description ??
      (role.code === 'SUPER_ADMIN' ? 'Akses penuh' : `${role.permissions.length} izin`),
    disabled: !canAssignRole(role, actor),
    disabledReason: 'Tidak dapat Anda berikan: memuat izin yang tidak Anda miliki.',
  }))
}
