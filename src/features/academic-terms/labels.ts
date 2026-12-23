import type { KrsStatus, Semester } from '@/features/academic-terms/api'
import type { Option } from '@/shared/components/types'

export const SEMESTER_LABEL: Record<Semester, string> = {
  GANJIL: 'Ganjil',
  GENAP: 'Genap',
  PENDEK: 'Pendek',
}

export const SEMESTER_OPTIONS: Option[] = (Object.keys(SEMESTER_LABEL) as Semester[]).map(
  (value) => ({ value, label: SEMESTER_LABEL[value] }),
)

export const KRS_STATUS_LABEL: Record<KrsStatus, string> = {
  NOT_SCHEDULED: 'Belum dijadwalkan',
  UPCOMING: 'Belum dibuka',
  OPEN: 'Dibuka',
  CLOSED: 'Ditutup',
}

/** "2026/2027" untuk tahun awal 2026. */
export function academicYearLabel(startYear: number) {
  return `${startYear}/${startYear + 1}`
}

/**
 * Tahun akademik yang paling mungkin dimaksud untuk sebuah tanggal: mulai Agustus dianggap
 * tahun akademik baru (Agustus 2026 → 2026/2027, Maret 2027 → 2026/2027).
 */
export function currentStartYear(today = new Date()) {
  return today.getMonth() >= 7 ? today.getFullYear() : today.getFullYear() - 1
}

/** Pilihan tahun akademik di sekitar tahun berjalan (lima tahun ke belakang, satu ke depan). */
export function startYearOptions(today = new Date()): Option[] {
  const current = currentStartYear(today)
  return Array.from({ length: 7 }, (_, i) => current + 1 - i).map((year) => ({
    value: String(year),
    label: academicYearLabel(year),
  }))
}
