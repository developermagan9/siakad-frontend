import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api, unwrap } from '@/shared/api/client'
import type { components, operations } from '@/shared/api/schema'

// Tipe diambil dari schema.d.ts (hasil `pnpm gen:api` dari docs/openapi.json backend), jadi
// path, parameter, dan field di bawah dicek TypeScript terhadap kontrak API.
export type Room = components['schemas']['Room']
export type RoomType = components['schemas']['RoomType']
export type RoomStatus = components['schemas']['RoomStatus']
export type RoomListQuery = NonNullable<operations['listRooms']['parameters']['query']>
export type RoomInput = components['schemas']['CreateRoomRequest']

/** Kunci cache TanStack Query; invalidasi `roomKeys.all` memuat ulang semua daftar ruang. */
export const roomKeys = {
  all: ['rooms'] as const,
  list: (query: RoomListQuery) => ['rooms', 'list', query] as const,
}

export function useRooms(query: RoomListQuery) {
  return useQuery({
    queryKey: roomKeys.list(query),
    queryFn: () => unwrap(api.GET('/api/v1/rooms', { params: { query } })),
    // Data halaman sebelumnya tetap tampil selama halaman/filter baru dimuat (tabel tidak berkedip).
    placeholderData: keepPreviousData,
  })
}

/** Tambah (tanpa `id`) atau ubah (dengan `id` + `version` + `status`) ruang kuliah. */
export function useSaveRoom() {
  const qc = useQueryClient()
  return useMutation({
    // Error ditangani form (applyServerErrors / notify), bukan toast global.
    meta: { silentError: true },
    mutationFn: (v: RoomInput & { id?: string; status?: RoomStatus; version?: number }) => {
      const { id, status, version, ...body } = v
      return id
        ? unwrap(
            api.PATCH('/api/v1/rooms/{id}', {
              params: { path: { id } },
              body: { ...body, status: status ?? 'ACTIVE', version: version ?? 0 },
            }),
          )
        : unwrap(api.POST('/api/v1/rooms', { body }))
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: roomKeys.all }),
  })
}

export function useDeleteRoom() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) =>
      unwrap(api.DELETE('/api/v1/rooms/{id}', { params: { path: { id } } })),
    onSuccess: () => qc.invalidateQueries({ queryKey: roomKeys.all }),
  })
}
