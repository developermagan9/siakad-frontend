import { z } from 'zod'
import type { Room, RoomInput } from '@/features/rooms/api'

// Aturan sama dengan tag `validate` di backend (pkg/dto/room) supaya error tampil sebelum request
// dikirim. Backend tetap memvalidasi ulang; error dari server dipasang ke field lewat
// applyServerErrors (mis. ROOM_CODE_TAKEN → field code).
const ROOM_CODE = /^[A-Z0-9][A-Z0-9_-]{0,19}$/
const wholeNumber = (min: number, max: number, label: string) =>
  z
    .string()
    .trim()
    .regex(/^-?\d+$/, `${label} harus bilangan bulat`)
    .refine((v) => Number(v) >= min && Number(v) <= max, `${label} harus ${min}–${max}`)

export const roomSchema = z.object({
  code: z
    .string()
    .trim()
    .regex(ROOM_CODE, 'Maksimal 20 karakter: huruf kapital, angka, tanda hubung, garis bawah.'),
  name: z.string().trim().min(1, 'Wajib diisi').max(100, 'Maksimal 100 karakter'),
  building: z.string().trim().min(1, 'Wajib diisi').max(100, 'Maksimal 100 karakter'),
  // Input angka di form disimpan sebagai string; '' = tidak diisi (lantai opsional).
  floor: z.union([z.literal(''), wholeNumber(-5, 100, 'Lantai')]),
  capacity: wholeNumber(1, 1000, 'Kapasitas'),
  type: z.enum(['KELAS', 'LAB', 'AULA', 'SEMINAR'], 'Pilih tipe ruang'),
  status: z.enum(['ACTIVE', 'INACTIVE']),
  notes: z.string().trim().max(500, 'Maksimal 500 karakter'),
})

export type RoomFormValues = z.input<typeof roomSchema>

export function roomFormValues(room?: Room): RoomFormValues {
  return {
    code: room?.code ?? '',
    name: room?.name ?? '',
    building: room?.building ?? '',
    floor: room?.floor === null || room?.floor === undefined ? '' : String(room.floor),
    capacity: room ? String(room.capacity) : '',
    type: room?.type ?? 'KELAS',
    status: room?.status ?? 'ACTIVE',
    notes: room?.notes ?? '',
  }
}

/** Nilai form (string) → body API (angka, null untuk yang kosong). */
export function roomBody(v: z.output<typeof roomSchema>): RoomInput {
  return {
    code: v.code,
    name: v.name,
    building: v.building,
    floor: v.floor === '' ? null : Number(v.floor),
    capacity: Number(v.capacity),
    type: v.type,
    notes: v.notes === '' ? null : v.notes,
  }
}
