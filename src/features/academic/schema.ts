import { z } from 'zod'
import type { StudentDetail } from '@/features/academic/api'
import { optionalEmail } from '@/features/users/schema'

/** Sama dengan validator backend `unitcode`. */
export const UNIT_CODE_PATTERN = /^[A-Z0-9][A-Z0-9_-]{0,19}$/
export const UNIT_CODE_HINT =
  'Maksimal 20 karakter: huruf kapital, angka, garis bawah, tanda hubung.'

/** Sama dengan validator backend `nim`. NIM juga menjadi username login. */
export const NIM_PATTERN = /^[A-Za-z0-9]{3,20}$/
export const NIM_HINT = '3–20 karakter, huruf dan angka saja.'

const required = (max: number) =>
  z.string().trim().min(1, 'Wajib diisi').max(max, `Maksimal ${max} karakter`)
const optionalText = (max: number) => z.string().trim().max(max, `Maksimal ${max} karakter`)

/** '' → null untuk field opsional saat dikirim ke API. */
export const orNull = (v: string) => (v === '' ? null : v)

export const facultySchema = z.object({
  code: z.string().trim().regex(UNIT_CODE_PATTERN, UNIT_CODE_HINT),
  name: required(150),
})

export const studyProgramSchema = z.object({
  facultyId: z.string().min(1, 'Pilih fakultas'),
  code: z.string().trim().regex(UNIT_CODE_PATTERN, UNIT_CODE_HINT),
  name: required(150),
  level: z.enum(['D3', 'D4', 'S1', 'S2', 'S3', 'PROFESI'], 'Pilih jenjang'),
})

export const lecturerSchema = z.object({
  nidn: z
    .string()
    .trim()
    .max(20, 'Maksimal 20 digit')
    .regex(/^[0-9]*$/, 'NIDN hanya berisi angka'),
  fullName: required(150),
  email: optionalEmail,
  studyProgramId: z.string(),
  status: z.enum(['ACTIVE', 'INACTIVE']),
})

/** Tanggal hari ini (zona waktu lokal) dalam format YYYY-MM-DD. */
function today() {
  const d = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/** Field mahasiswa yang sama untuk tambah & ubah (NIM hanya saat tambah, status hanya saat ubah). */
export const studentSchema = z.object({
  nim: z.string().trim().regex(NIM_PATTERN, NIM_HINT),
  fullName: required(150),
  email: optionalEmail,
  studyProgramId: z.string().min(1, 'Pilih program studi'),
  entryYear: z.string().regex(/^\d{4}$/, 'Pilih angkatan'),
  status: z.enum(['ACTIVE', 'LEAVE', 'GRADUATED', 'DROPPED_OUT', 'INACTIVE']),
  gender: z.enum(['', 'L', 'P']),
  birthPlace: optionalText(100),
  birthDate: z
    .string()
    .refine((v) => v === '' || /^\d{4}-\d{2}-\d{2}$/.test(v), 'Format tanggal tidak valid')
    .refine((v) => v === '' || v <= today(), 'Tanggal lahir tidak boleh di masa depan'),
  phone: optionalText(30).regex(/^[0-9+()\s-]*$/, 'Hanya angka, spasi, +, -, dan tanda kurung'),
  address: optionalText(500),
  advisorId: z.string(),
})

export type StudentFormValues = z.input<typeof studentSchema>

export function emptyStudentValues(): StudentFormValues {
  return {
    nim: '',
    fullName: '',
    email: '',
    studyProgramId: '',
    entryYear: String(new Date().getFullYear()),
    status: 'ACTIVE',
    gender: '',
    birthPlace: '',
    birthDate: '',
    phone: '',
    address: '',
    advisorId: '',
  }
}

export function studentValues(s: StudentDetail): StudentFormValues {
  return {
    nim: s.nim,
    fullName: s.fullName,
    email: s.email ?? '',
    studyProgramId: s.studyProgram.id,
    entryYear: String(s.entryYear),
    status: s.status,
    gender: s.gender ?? '',
    birthPlace: s.birthPlace ?? '',
    birthDate: s.birthDate ?? '',
    phone: s.phone ?? '',
    address: s.address ?? '',
    advisorId: s.advisor?.id ?? '',
  }
}

/** Badan permintaan bersama (tanpa nim/status/version). */
export function studentBody(v: z.output<typeof studentSchema>) {
  return {
    fullName: v.fullName,
    email: orNull(v.email),
    studyProgramId: v.studyProgramId,
    entryYear: Number(v.entryYear),
    gender: v.gender === '' ? null : v.gender,
    birthPlace: orNull(v.birthPlace),
    birthDate: orNull(v.birthDate),
    phone: orNull(v.phone),
    address: orNull(v.address),
    advisorId: orNull(v.advisorId),
  }
}
