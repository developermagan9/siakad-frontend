import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api, unwrap } from '@/shared/api/client'
import type { components, operations } from '@/shared/api/schema'

export type UserSummary = components['schemas']['UserSummary']
export type UserDetail = components['schemas']['UserDetail']
export type CreateUserInput = components['schemas']['CreateUserRequest']
export type UpdateUserInput = components['schemas']['UpdateUserRequest']
export type UserListQuery = NonNullable<operations['listUsers']['parameters']['query']>

export const userKeys = {
  all: ['users'] as const,
  list: (query: UserListQuery) => ['users', 'list', query] as const,
  detail: (id: string) => ['users', 'detail', id] as const,
  sessions: (id: string) => ['users', 'sessions', id] as const,
}

export function useUsers(query: UserListQuery) {
  return useQuery({
    queryKey: userKeys.list(query),
    queryFn: () => unwrap(api.GET('/api/v1/users', { params: { query } })),
    placeholderData: keepPreviousData,
  })
}

export function useUser(id: string) {
  return useQuery({
    queryKey: userKeys.detail(id),
    queryFn: () => unwrap(api.GET('/api/v1/users/{id}', { params: { path: { id } } })),
  })
}

export function useUserSessions(id: string) {
  return useQuery({
    queryKey: userKeys.sessions(id),
    queryFn: () => unwrap(api.GET('/api/v1/users/{id}/sessions', { params: { path: { id } } })),
  })
}

/** Setelah mutasi: perbarui detail di cache dan muat ulang daftar. */
function useUserMutation<TVars, TResult>(
  mutationFn: (vars: TVars) => Promise<TResult>,
  userIdOf: (vars: TVars) => string,
) {
  const qc = useQueryClient()
  return useMutation({
    meta: { silentError: true },
    mutationFn,
    onSuccess: async (result, vars) => {
      const id = userIdOf(vars)
      if (result && typeof result === 'object' && 'version' in result) {
        qc.setQueryData(userKeys.detail(id), result)
      }
      await Promise.all([
        qc.invalidateQueries({ queryKey: ['users', 'list'] }),
        qc.invalidateQueries({ queryKey: userKeys.sessions(id) }),
        qc.invalidateQueries({ queryKey: ['roles'] }),
      ])
    },
  })
}

export function useCreateUser() {
  const qc = useQueryClient()
  return useMutation({
    meta: { silentError: true },
    mutationFn: (body: CreateUserInput) => unwrap(api.POST('/api/v1/users', { body })),
    onSuccess: () =>
      Promise.all([
        qc.invalidateQueries({ queryKey: ['users', 'list'] }),
        qc.invalidateQueries({ queryKey: ['roles'] }),
      ]),
  })
}

export function useUpdateUser() {
  return useUserMutation(
    ({ id, body }: { id: string; body: UpdateUserInput }) =>
      unwrap(api.PATCH('/api/v1/users/{id}', { params: { path: { id } }, body })),
    (v) => v.id,
  )
}

export function useSetUserRoles() {
  return useUserMutation(
    ({ id, roleIds }: { id: string; roleIds: string[] }) =>
      unwrap(api.PUT('/api/v1/users/{id}/roles', { params: { path: { id } }, body: { roleIds } })),
    (v) => v.id,
  )
}

export function useSetUserStatus() {
  return useUserMutation(
    ({ id, status }: { id: string; status: 'ACTIVE' | 'DISABLED' }) =>
      unwrap(api.PUT('/api/v1/users/{id}/status', { params: { path: { id } }, body: { status } })),
    (v) => v.id,
  )
}

export function useUnlockUser() {
  return useUserMutation(
    (id: string) => unwrap(api.POST('/api/v1/users/{id}/unlock', { params: { path: { id } } })),
    (id) => id,
  )
}

export function useResetUserPassword() {
  const qc = useQueryClient()
  return useMutation({
    meta: { silentError: true },
    mutationFn: ({ id, newPassword }: { id: string; newPassword: string }) =>
      unwrap(
        api.POST('/api/v1/users/{id}/reset-password', {
          params: { path: { id } },
          body: { newPassword },
        }),
      ),
    onSuccess: (_r, { id }) =>
      Promise.all([
        qc.invalidateQueries({ queryKey: userKeys.detail(id) }),
        qc.invalidateQueries({ queryKey: userKeys.sessions(id) }),
        qc.invalidateQueries({ queryKey: ['users', 'list'] }),
      ]),
  })
}

export function useRevokeUserSessions() {
  return useUserMutation(
    (id: string) =>
      unwrap(api.POST('/api/v1/users/{id}/revoke-sessions', { params: { path: { id } } })),
    (id) => id,
  )
}

/** Kata sandi sementara acak (12 karakter, ada huruf & angka, tanpa karakter mirip seperti 0/O). */
export function generateTemporaryPassword(length = 12): string {
  const letters = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ'
  const digits = '23456789'
  const all = letters + digits
  const pick = (set: string) => {
    const buf = new Uint32Array(1)
    crypto.getRandomValues(buf)
    return set[buf[0]! % set.length]!
  }
  const chars = [pick(letters), pick(digits)]
  while (chars.length < length) chars.push(pick(all))
  // Acak posisi agar huruf/angka wajib tidak selalu di depan.
  for (let i = chars.length - 1; i > 0; i--) {
    const buf = new Uint32Array(1)
    crypto.getRandomValues(buf)
    const j = buf[0]! % (i + 1)
    ;[chars[i], chars[j]] = [chars[j]!, chars[i]!]
  }
  return chars.join('')
}
