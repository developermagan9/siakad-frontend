import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api, ApiError, unwrap } from '@/shared/api/client'
import type { components, operations } from '@/shared/api/schema'

// Tipe diambil dari schema.d.ts (hasil `pnpm gen:api`), jadi path, parameter, dan field di bawah
// dicek TypeScript terhadap kontrak API.
export type AcademicTerm = components['schemas']['AcademicTerm']
export type Semester = components['schemas']['Semester']
export type KrsStatus = components['schemas']['KrsStatus']
export type AcademicTermListQuery = NonNullable<
  operations['listAcademicTerms']['parameters']['query']
>
export type AcademicTermInput = components['schemas']['CreateAcademicTermRequest']

/** Kunci cache; invalidasi `academicTermKeys.all` memuat ulang daftar dan periode aktif. */
export const academicTermKeys = {
  all: ['academic-terms'] as const,
  list: (query: AcademicTermListQuery) => ['academic-terms', 'list', query] as const,
  active: ['academic-terms', 'active'] as const,
}

export function useAcademicTerms(query: AcademicTermListQuery) {
  return useQuery({
    queryKey: academicTermKeys.list(query),
    queryFn: () => unwrap(api.GET('/api/v1/academic-terms', { params: { query } })),
    placeholderData: keepPreviousData,
  })
}

/**
 * Periode yang sedang aktif, atau `null` bila belum ada (404 ACTIVE_ACADEMIC_TERM_NOT_FOUND).
 * Bisa dipakai semua pengguna yang masuk (tidak butuh izin academic_term:read).
 */
export function useActiveAcademicTerm() {
  return useQuery({
    queryKey: academicTermKeys.active,
    queryFn: async () => {
      try {
        return await unwrap(api.GET('/api/v1/academic-terms/active'))
      } catch (err) {
        if (err instanceof ApiError && err.code === 'ACTIVE_ACADEMIC_TERM_NOT_FOUND') return null
        throw err
      }
    },
    staleTime: 5 * 60_000,
  })
}

/** Tambah (tanpa `id`) atau ubah (dengan `id` + `version`) periode akademik. */
export function useSaveAcademicTerm() {
  const qc = useQueryClient()
  return useMutation({
    // Error ditangani form (applyServerErrors / notify), bukan toast global.
    meta: { silentError: true },
    mutationFn: (v: AcademicTermInput & { id?: string; version?: number }) => {
      const { id, version, ...body } = v
      return id
        ? unwrap(
            api.PATCH('/api/v1/academic-terms/{id}', {
              params: { path: { id } },
              body: { ...body, version: version ?? 0 },
            }),
          )
        : unwrap(api.POST('/api/v1/academic-terms', { body }))
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: academicTermKeys.all }),
  })
}

export function useActivateAcademicTerm() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) =>
      unwrap(api.POST('/api/v1/academic-terms/{id}/activate', { params: { path: { id } } })),
    onSuccess: () => qc.invalidateQueries({ queryKey: academicTermKeys.all }),
  })
}

export function useDeleteAcademicTerm() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) =>
      unwrap(api.DELETE('/api/v1/academic-terms/{id}', { params: { path: { id } } })),
    onSuccess: () => qc.invalidateQueries({ queryKey: academicTermKeys.all }),
  })
}
