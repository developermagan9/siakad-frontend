import type { RoomStatus, RoomType } from '@/features/rooms/api'
import type { Option } from '@/shared/components/types'

export const ROOM_TYPE_LABEL: Record<RoomType, string> = {
  KELAS: 'Kelas',
  LAB: 'Laboratorium',
  AULA: 'Aula',
  SEMINAR: 'Ruang seminar',
}

export const ROOM_TYPE_OPTIONS: Option[] = (Object.keys(ROOM_TYPE_LABEL) as RoomType[]).map(
  (value) => ({ value, label: ROOM_TYPE_LABEL[value] }),
)

export const ROOM_STATUS_OPTIONS: { value: RoomStatus; label: string }[] = [
  { value: 'ACTIVE', label: 'Aktif' },
  { value: 'INACTIVE', label: 'Nonaktif' },
]

/** "Lantai 2", "Lantai dasar", "Basement 1", atau "—". */
export function floorLabel(floor: number | null | undefined) {
  if (floor === null || floor === undefined) return '—'
  if (floor === 0) return 'Lantai dasar'
  return floor < 0 ? `Basement ${-floor}` : `Lantai ${floor}`
}
