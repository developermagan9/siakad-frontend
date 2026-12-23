import type { CourseStatus, CourseType } from '@/features/courses/api'

export const COURSE_TYPE_LABEL: Record<CourseType, string> = {
  WAJIB: 'Wajib',
  PILIHAN: 'Pilihan',
}

export const COURSE_TYPE_OPTIONS = (Object.keys(COURSE_TYPE_LABEL) as CourseType[]).map(
  (value) => ({
    value,
    label: COURSE_TYPE_LABEL[value],
  }),
)

export const COURSE_STATUS_OPTIONS: { value: CourseStatus; label: string }[] = [
  { value: 'ACTIVE', label: 'Aktif' },
  { value: 'INACTIVE', label: 'Nonaktif' },
]

export const SEMESTER_OPTIONS = Array.from({ length: 14 }, (_, i) => ({
  value: String(i + 1),
  label: `Semester ${i + 1}`,
}))
