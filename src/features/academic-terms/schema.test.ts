import { describe, expect, it } from 'vitest'
import {
  academicYearLabel,
  currentStartYear,
  startYearOptions,
} from '@/features/academic-terms/labels'
import {
  academicTermBody,
  academicTermFormValues,
  academicTermSchema,
} from '@/features/academic-terms/schema'

describe('academicTermSchema', () => {
  const valid = {
    ...academicTermFormValues(),
    startYear: '2026',
    startDate: '2026-09-01',
    endDate: '2027-01-31',
  }
  const errorPaths = (input: object) =>
    academicTermSchema
      .safeParse({ ...valid, ...input })
      .error?.issues.map((i) => i.path[0])
      .sort()

  it('mengubah nilai form menjadi body API (tanggal KRS kosong → null)', () => {
    expect(academicTermBody(academicTermSchema.parse(valid))).toEqual({
      startYear: 2026,
      semester: 'GANJIL',
      startDate: '2026-09-01',
      endDate: '2027-01-31',
      krsStartDate: null,
      krsEndDate: null,
    })
    const withKrs = academicTermSchema.parse({
      ...valid,
      krsStartDate: '2026-08-15',
      krsEndDate: '2026-08-31',
    })
    expect(academicTermBody(withKrs)).toMatchObject({
      krsStartDate: '2026-08-15',
      krsEndDate: '2026-08-31',
    })
  })

  it('menerapkan aturan tanggal yang sama dengan backend', () => {
    expect(errorPaths({ endDate: '2026-09-01' })).toEqual(['endDate'])
    expect(errorPaths({ krsEndDate: '2026-08-31' })).toEqual(['krsStartDate'])
    expect(errorPaths({ krsStartDate: '2026-08-15' })).toEqual(['krsEndDate'])
    expect(errorPaths({ krsStartDate: '2026-08-31', krsEndDate: '2026-08-15' })).toEqual([
      'krsEndDate',
    ])
    expect(errorPaths({ krsStartDate: '2026-08-15', krsEndDate: '2027-02-01' })).toEqual([
      'krsEndDate',
    ])
    // KRS satu hari dan KRS yang ditutup tepat di akhir periode sah.
    expect(errorPaths({ krsStartDate: '2026-08-20', krsEndDate: '2026-08-20' })).toBeUndefined()
    expect(errorPaths({ krsStartDate: '2027-01-01', krsEndDate: '2027-01-31' })).toBeUndefined()
  })

  it('mewajibkan tanggal periode dan semester yang dikenal', () => {
    expect(errorPaths({ startDate: '', endDate: '', semester: 'SISIPAN' })).toEqual([
      'endDate',
      'semester',
      'startDate',
    ])
  })
})

describe('label periode', () => {
  it('menamai tahun akademik dan menebak tahun berjalan (mulai Agustus)', () => {
    expect(academicYearLabel(2026)).toBe('2026/2027')
    expect(currentStartYear(new Date(2026, 7, 1))).toBe(2026)
    expect(currentStartYear(new Date(2027, 2, 15))).toBe(2026)
    const options = startYearOptions(new Date(2026, 9, 1))
    expect(options[0]).toEqual({ value: '2027', label: '2027/2028' })
    expect(options).toContainEqual({ value: '2026', label: '2026/2027' })
  })
})
