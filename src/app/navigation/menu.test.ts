import { describe, expect, it } from 'vitest'
import { firstAllowedPath, visibleMenu } from '@/app/navigation/menu'

const has = (perms: string[]) => (p: string) => perms.includes(p)

describe('menu', () => {
  it('shows only items the user is allowed to open', () => {
    const titles = visibleMenu(has(['user:read'])).flatMap((s) => s.items.map((i) => i.title))
    expect(titles).toEqual(['Pengguna', 'Akun & Keamanan'])
  })

  it('drops sections without visible items', () => {
    const sections = visibleMenu(has([])).map((s) => s.title)
    expect(sections).toEqual(['Akun'])
  })

  it('shows the student section only to accounts linked to a student', () => {
    const perms = has(['student:read_own'])
    expect(visibleMenu(perms, false).map((s) => s.title)).toEqual(['Akun'])
    expect(visibleMenu(perms, true).map((s) => s.title)).toEqual(['Mahasiswa', 'Akun'])
    expect(firstAllowedPath(perms, true)).toBe('/beranda')
  })

  it('shows Ruang Kuliah under Data Akademik for room:read', () => {
    const sections = visibleMenu(has(['room:read']))
    expect(sections.map((s) => s.title)).toEqual(['Data Akademik', 'Akun'])
    expect(sections[0]?.items.map((i) => i.path)).toEqual(['/ruang'])
    expect(firstAllowedPath(has(['room:read']))).toBe('/ruang')
  })

  it('shows Periode Akademik under Data Akademik for academic_term:read', () => {
    const sections = visibleMenu(has(['academic_term:read']))
    expect(sections.map((s) => s.title)).toEqual(['Data Akademik', 'Akun'])
    expect(sections[0]?.items.map((i) => i.path)).toEqual(['/periode-akademik'])
    expect(firstAllowedPath(has(['academic_term:read']))).toBe('/periode-akademik')
  })

  it('shows Mata Kuliah under Data Akademik for course:read', () => {
    const sections = visibleMenu(has(['course:read']))
    expect(sections.map((s) => s.title)).toEqual(['Data Akademik', 'Akun'])
    expect(sections[0]?.items.map((i) => i.path)).toEqual(['/mata-kuliah'])
    expect(firstAllowedPath(has(['course:read']))).toBe('/mata-kuliah')
  })

  it('sends users to the first page they can open', () => {
    expect(firstAllowedPath(has(['user:read', 'role:read']))).toBe('/pengguna')
    expect(firstAllowedPath(has(['role:read']))).toBe('/peran')
    expect(firstAllowedPath(has([]))).toBe('/akun')
  })
})
