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

  it('sends users to the first page they can open', () => {
    expect(firstAllowedPath(has(['user:read', 'role:read']))).toBe('/pengguna')
    expect(firstAllowedPath(has(['role:read']))).toBe('/peran')
    expect(firstAllowedPath(has([]))).toBe('/akun')
  })
})
