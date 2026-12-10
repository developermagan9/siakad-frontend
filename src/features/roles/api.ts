import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api, unwrap } from '@/shared/api/client'
import type { components } from '@/shared/api/schema'

export type Role = components['schemas']['RoleDetail']
export type Permission = components['schemas']['Permission']
export type CreateRoleInput = components['schemas']['CreateRoleRequest']
export type UpdateRoleInput = components['schemas']['UpdateRoleRequest']

/** Peran yang tidak dapat diubah lewat UI maupun API. */
export const SUPER_ADMIN = 'SUPER_ADMIN'

export const roleKeys = {
  all: ['roles'] as const,
  permissions: ['permissions'] as const,
}

export function useRoles(enabled = true) {
  return useQuery({
    queryKey: roleKeys.all,
    queryFn: () => unwrap(api.GET('/api/v1/roles')),
    enabled,
  })
}

export function usePermissions(enabled = true) {
  return useQuery({
    queryKey: roleKeys.permissions,
    queryFn: () => unwrap(api.GET('/api/v1/permissions')),
    staleTime: 10 * 60_000,
    enabled,
  })
}

function useInvalidateRoles() {
  const qc = useQueryClient()
  return () =>
    Promise.all([
      qc.invalidateQueries({ queryKey: roleKeys.all }),
      // Perubahan izin peran memengaruhi daftar & detail pengguna.
      qc.invalidateQueries({ queryKey: ['users'] }),
    ])
}

export function useCreateRole() {
  const invalidate = useInvalidateRoles()
  return useMutation({
    meta: { silentError: true },
    mutationFn: (body: CreateRoleInput) => unwrap(api.POST('/api/v1/roles', { body })),
    onSuccess: invalidate,
  })
}

export function useUpdateRole() {
  const invalidate = useInvalidateRoles()
  return useMutation({
    meta: { silentError: true },
    mutationFn: ({ id, body }: { id: string; body: UpdateRoleInput }) =>
      unwrap(api.PATCH('/api/v1/roles/{id}', { params: { path: { id } }, body })),
    onSuccess: invalidate,
  })
}

export function useDeleteRole() {
  const invalidate = useInvalidateRoles()
  return useMutation({
    mutationFn: (id: string) =>
      unwrap(api.DELETE('/api/v1/roles/{id}', { params: { path: { id } } })),
    onSuccess: invalidate,
  })
}

export type RoleActor = {
  isSuperAdmin: boolean
  hasPermission: (p: string) => boolean
  /** Izin swalayan (`_own`) tidak perlu dimiliki aktor untuk diberikan. */
  isSelfService: (p: string) => boolean
}

/**
 * Apakah aktor boleh memberikan peran ini: semua izin non-swalayan harus dimiliki aktor, dan peran
 * SUPER_ADMIN hanya oleh Super Admin (aturan yang sama diperiksa backend).
 */
export function canAssignRole(role: Pick<Role, 'code' | 'permissions'>, actor: RoleActor) {
  if (role.code === SUPER_ADMIN) return actor.isSuperAdmin
  return role.permissions.every((p) => actor.isSelfService(p) || actor.hasPermission(p))
}

/** Kumpulan kode izin swalayan dari katalog izin. */
export function selfServiceChecker(permissions: Permission[] | undefined) {
  const set = new Set((permissions ?? []).filter((p) => p.selfService).map((p) => p.code))
  return (code: string) => set.has(code)
}
