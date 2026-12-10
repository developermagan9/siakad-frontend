import { describe, expect, it } from 'vitest'
import { floorLabel } from '@/features/rooms/labels'
import { roomBody, roomFormValues, roomSchema } from '@/features/rooms/schema'

describe('roomSchema', () => {
  const valid = {
    ...roomFormValues(),
    code: 'K-201',
    name: 'Ruang 201',
    building: 'Gedung K',
    capacity: '40',
  }

  it('mengubah nilai form menjadi body API', () => {
    expect(roomBody(roomSchema.parse({ ...valid, floor: '2', notes: '  AC  ' }))).toEqual({
      code: 'K-201',
      name: 'Ruang 201',
      building: 'Gedung K',
      floor: 2,
      capacity: 40,
      type: 'KELAS',
      notes: 'AC',
    })
    expect(roomBody(roomSchema.parse(valid))).toMatchObject({ floor: null, notes: null })
  })

  it('menolak kode huruf kecil, kapasitas 0, dan lantai di luar batas', () => {
    const r = roomSchema.safeParse({ ...valid, code: 'k 201', capacity: '0', floor: '200' })
    expect(r.error?.issues.map((i) => i.path[0]).sort()).toEqual(['capacity', 'code', 'floor'])
  })
})

describe('floorLabel', () => {
  it('menamai lantai', () => {
    expect(floorLabel(2)).toBe('Lantai 2')
    expect(floorLabel(0)).toBe('Lantai dasar')
    expect(floorLabel(-1)).toBe('Basement 1')
    expect(floorLabel(null)).toBe('—')
  })
})
