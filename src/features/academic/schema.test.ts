import { describe, expect, it } from 'vitest'
import { entryYearOptions, formatDate, studyProgramLabel } from '@/features/academic/labels'
import { emptyStudentValues, studentBody, studentSchema } from '@/features/academic/schema'

describe('studentSchema', () => {
  const valid = {
    ...emptyStudentValues(),
    nim: '2024001',
    fullName: '  Budi Santoso ',
    studyProgramId: '0193a000-0000-7000-8000-000000000001',
    entryYear: '2024',
  }

  it('field opsional kosong dikirim sebagai null', () => {
    const v = studentSchema.parse(valid)
    expect(studentBody(v)).toEqual({
      fullName: 'Budi Santoso',
      email: null,
      studyProgramId: valid.studyProgramId,
      entryYear: 2024,
      gender: null,
      birthPlace: null,
      birthDate: null,
      phone: null,
      address: null,
      advisorId: null,
    })
  })

  it('menolak NIM dengan simbol dan tanggal lahir di masa depan', () => {
    const r = studentSchema.safeParse({ ...valid, nim: '2024-001', birthDate: '2999-01-01' })
    expect(r.success).toBe(false)
    const paths = r.error?.issues.map((i) => i.path.join('.'))
    expect(paths).toContain('nim')
    expect(paths).toContain('birthDate')
  })

  it('wajib memilih program studi', () => {
    const r = studentSchema.safeParse({ ...valid, studyProgramId: '' })
    expect(r.error?.issues[0]?.path).toEqual(['studyProgramId'])
  })
})

describe('label akademik', () => {
  it('studyProgramLabel', () => {
    expect(studyProgramLabel({ level: 'S1', name: 'Informatika' })).toBe('S1 Informatika')
    expect(studyProgramLabel({ level: 'PROFESI', name: 'Ners' })).toBe('Profesi Ners')
  })

  it('formatDate tanpa geser zona waktu', () => {
    expect(formatDate('2005-08-17')).toBe('17 Agustus 2005')
    expect(formatDate(null)).toBe('—')
  })

  it('entryYearOptions mulai tahun depan, terbaru di atas', () => {
    const opts = entryYearOptions(new Date(2026, 5, 1))
    expect(opts[0]?.value).toBe('2027')
    expect(opts).toHaveLength(17)
  })
})
