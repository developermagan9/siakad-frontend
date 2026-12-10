import type { Option } from '@/shared/components/types'
import type { StudentStatus, StudyProgram, StudyProgramLevel } from '@/features/academic/api'

export const STUDENT_STATUS_LABEL: Record<StudentStatus, string> = {
  ACTIVE: 'Aktif',
  LEAVE: 'Cuti',
  GRADUATED: 'Lulus',
  DROPPED_OUT: 'Keluar',
  INACTIVE: 'Nonaktif',
}

export const STUDENT_STATUS_OPTIONS: Option[] = (
  Object.keys(STUDENT_STATUS_LABEL) as StudentStatus[]
).map((value) => ({ value, label: STUDENT_STATUS_LABEL[value] }))

export const LEVEL_OPTIONS: Option[] = (
  ['D3', 'D4', 'S1', 'S2', 'S3', 'PROFESI'] as StudyProgramLevel[]
).map((value) => ({ value, label: value === 'PROFESI' ? 'Profesi' : value }))

export const GENDER_OPTIONS: Option[] = [
  { value: 'L', label: 'Laki-laki' },
  { value: 'P', label: 'Perempuan' },
]

export const GENDER_LABEL: Record<string, string> = { L: 'Laki-laki', P: 'Perempuan' }

export const LECTURER_STATUS_OPTIONS: Option[] = [
  { value: 'ACTIVE', label: 'Aktif' },
  { value: 'INACTIVE', label: 'Nonaktif' },
]

/** Tahun angkatan: 15 tahun terakhir sampai tahun depan, terbaru di atas. */
export function entryYearOptions(now = new Date()): Option[] {
  const max = now.getFullYear() + 1
  return Array.from({ length: 17 }, (_, i) => String(max - i)).map((y) => ({ value: y, label: y }))
}

/** "2005-08-17" → "17 Agustus 2005". */
export function formatDate(iso: string | null | undefined, fallback = '—') {
  if (!iso) return fallback
  const [y, m, d] = iso.split('-').map(Number)
  if (!y || !m || !d) return fallback
  return new Intl.DateTimeFormat('id-ID', { dateStyle: 'long', timeZone: 'UTC' }).format(
    new Date(Date.UTC(y, m - 1, d)),
  )
}

/** "S1 Informatika" */
export function studyProgramLabel(p: { level: string; name: string }) {
  return `${p.level === 'PROFESI' ? 'Profesi' : p.level} ${p.name}`
}

/** Pilihan program studi, dikelompokkan per fakultas. */
export function studyProgramOptions(programs: StudyProgram[] | undefined): Option[] {
  return (programs ?? []).map((p) => ({
    value: p.id,
    label: studyProgramLabel(p),
    group: p.facultyName,
  }))
}
