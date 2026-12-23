import { z } from 'zod'
import type { Course, CourseInput } from '@/features/courses/api'

const UNIT_CODE = /^[A-Z0-9][A-Z0-9_-]{0,19}$/
const wholeNumber = (min: number, max: number, label: string) =>
  z
    .string()
    .trim()
    .regex(/^\d+$/, `${label} harus bilangan bulat`)
    .refine((v) => Number(v) >= min && Number(v) <= max, `${label} harus ${min}–${max}`)

export const courseSchema = z.object({
  studyProgramId: z.string().min(1, 'Pilih program studi'),
  code: z
    .string()
    .trim()
    .regex(UNIT_CODE, 'Maksimal 20 karakter: huruf kapital, angka, tanda hubung, garis bawah.'),
  name: z.string().trim().min(1, 'Wajib diisi').max(150, 'Maksimal 150 karakter'),
  credits: wholeNumber(1, 24, 'SKS'),
  semester: wholeNumber(1, 14, 'Semester'),
  type: z.enum(['WAJIB', 'PILIHAN'], 'Pilih jenis mata kuliah'),
  status: z.enum(['ACTIVE', 'INACTIVE']),
  description: z.string().trim().max(1000, 'Maksimal 1000 karakter'),
  prerequisiteIds: z.array(z.string()).max(20, 'Maksimal 20 prasyarat'),
})

export type CourseFormValues = z.input<typeof courseSchema>

export function courseFormValues(course?: Course, studyProgramId = ''): CourseFormValues {
  return {
    studyProgramId: course?.studyProgram.id ?? studyProgramId,
    code: course?.code ?? '',
    name: course?.name ?? '',
    credits: course ? String(course.credits) : '',
    semester: course ? String(course.semester) : '1',
    type: course?.type ?? 'WAJIB',
    status: course?.status ?? 'ACTIVE',
    description: course?.description ?? '',
    prerequisiteIds: course?.prerequisites.map((p) => p.id) ?? [],
  }
}

export function courseBody(v: z.output<typeof courseSchema>): CourseInput {
  return {
    studyProgramId: v.studyProgramId,
    code: v.code,
    name: v.name,
    credits: Number(v.credits),
    semester: Number(v.semester),
    type: v.type,
    description: v.description === '' ? null : v.description,
    prerequisiteIds: v.prerequisiteIds,
  }
}
