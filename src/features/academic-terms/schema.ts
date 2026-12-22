import { z } from 'zod'
import type { AcademicTerm, AcademicTermInput } from '@/features/academic-terms/api'
import { currentStartYear } from '@/features/academic-terms/labels'

// Aturan sama dengan backend (tag `validate` di pkg/dto/academicterm + validateDates di
// service/academicterm) supaya error tampil sebelum request dikirim. Backend tetap memvalidasi
// ulang; error dari server dipasang ke field lewat applyServerErrors (mis. ACADEMIC_TERM_EXISTS →
// field semester). Tanggal berformat YYYY-MM-DD (nilai input type="date"), jadi perbandingan string
// sama dengan perbandingan tanggal.
const DATE = /^\d{4}-\d{2}-\d{2}$/
const requiredDate = z.string().regex(DATE, 'Wajib diisi')
const optionalDate = z.union([z.literal(''), z.string().regex(DATE, 'Tanggal tidak valid')])

export const academicTermSchema = z
  .object({
    startYear: z
      .string()
      .regex(/^\d{4}$/, 'Pilih tahun akademik')
      .refine((v) => Number(v) >= 2000 && Number(v) <= 2100, 'Tahun harus 2000–2100'),
    semester: z.enum(['GANJIL', 'GENAP', 'PENDEK'], 'Pilih semester'),
    startDate: requiredDate,
    endDate: requiredDate,
    krsStartDate: optionalDate,
    krsEndDate: optionalDate,
  })
  .superRefine((v, ctx) => {
    if (v.startDate && v.endDate && v.endDate <= v.startDate) {
      ctx.addIssue({
        code: 'custom',
        path: ['endDate'],
        message: 'Tanggal selesai harus setelah tanggal mulai.',
      })
    }
    if (!v.krsStartDate && v.krsEndDate) {
      ctx.addIssue({
        code: 'custom',
        path: ['krsStartDate'],
        message: 'Isi tanggal buka KRS, atau kosongkan keduanya.',
      })
    } else if (v.krsStartDate && !v.krsEndDate) {
      ctx.addIssue({
        code: 'custom',
        path: ['krsEndDate'],
        message: 'Isi tanggal tutup KRS, atau kosongkan keduanya.',
      })
    } else if (v.krsStartDate && v.krsEndDate) {
      if (v.krsEndDate < v.krsStartDate) {
        ctx.addIssue({
          code: 'custom',
          path: ['krsEndDate'],
          message: 'Tanggal tutup KRS tidak boleh sebelum tanggal buka.',
        })
      } else if (v.endDate && v.krsEndDate > v.endDate) {
        ctx.addIssue({
          code: 'custom',
          path: ['krsEndDate'],
          message: 'KRS harus ditutup paling lambat pada tanggal selesai periode.',
        })
      }
    }
  })

export type AcademicTermFormValues = z.input<typeof academicTermSchema>

export function academicTermFormValues(term?: AcademicTerm): AcademicTermFormValues {
  return {
    startYear: String(term?.startYear ?? currentStartYear()),
    semester: term?.semester ?? 'GANJIL',
    startDate: term?.startDate ?? '',
    endDate: term?.endDate ?? '',
    krsStartDate: term?.krsStartDate ?? '',
    krsEndDate: term?.krsEndDate ?? '',
  }
}

/** Nilai form (string) → body API (angka, null untuk tanggal KRS yang kosong). */
export function academicTermBody(v: z.output<typeof academicTermSchema>): AcademicTermInput {
  return {
    startYear: Number(v.startYear),
    semester: v.semester,
    startDate: v.startDate,
    endDate: v.endDate,
    krsStartDate: v.krsStartDate === '' ? null : v.krsStartDate,
    krsEndDate: v.krsEndDate === '' ? null : v.krsEndDate,
  }
}
