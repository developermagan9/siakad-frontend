import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api, unwrap } from '@/shared/api/client'

const sessionsKey = ['me', 'sessions'] as const

export function useMySessions() {
  return useQuery({
    queryKey: sessionsKey,
    queryFn: () => unwrap(api.GET('/api/v1/me/sessions')),
  })
}

export function useRevokeMySession() {
  const qc = useQueryClient()
  return useMutation({
    meta: { silentError: true },
    mutationFn: (sessionId: string) =>
      unwrap(api.DELETE('/api/v1/me/sessions/{sessionId}', { params: { path: { sessionId } } })),
    onSettled: () => qc.invalidateQueries({ queryKey: sessionsKey }),
  })
}

export function useRevokeMyOtherSessions() {
  const qc = useQueryClient()
  return useMutation({
    meta: { silentError: true },
    mutationFn: () => unwrap(api.POST('/api/v1/me/sessions/revoke-others')),
    onSettled: () => qc.invalidateQueries({ queryKey: sessionsKey }),
  })
}

export function invalidateMySessions(qc: ReturnType<typeof useQueryClient>) {
  return qc.invalidateQueries({ queryKey: sessionsKey })
}
