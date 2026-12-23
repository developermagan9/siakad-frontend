import { describe, expect, it } from 'vitest'
import { courseBody, courseFormValues, courseSchema } from '@/features/courses/schema'

describe('courseSchema', () => {
  const valid = {
    ...courseFormValues(undefined, 'sp-1'),
    code: 'INF201',
    name: 'Struktur Data',
    credits: '3',
    semester: '2',
  }

  it('mengubah nilai form menjadi body API', () => {
    expect(
      courseBody(
        courseSchema.parse({ ...valid, description: '  Lanjutan  ', prerequisiteIds: ['a'] }),
      ),
    ).toEqual({
      studyProgramId: 'sp-1',
      code: 'INF201',
      name: 'Struktur Data',
      credits: 3,
      semester: 2,
      type: 'WAJIB',
      description: 'Lanjutan',
      prerequisiteIds: ['a'],
    })
    expect(courseBody(courseSchema.parse(valid)).description).toBeNull()
  })

  it('menolak kode huruf kecil, SKS 0, semester 15, dan prodi kosong', () => {
    const r = courseSchema.safeParse({
      ...valid,
      code: 'inf 1',
      credits: '0',
      semester: '15',
      studyProgramId: '',
    })
    expect(r.error?.issues.map((i) => i.path[0]).sort()).toEqual([
      'code',
      'credits',
      'semester',
      'studyProgramId',
    ])
  })
})
