import { describe, expect, it } from 'vitest'
import { nextSort, parseSort } from '@/shared/components/data-table/types'

describe('sort helpers', () => {
  it('parseSort', () => {
    expect(parseSort('name,desc')).toEqual({ field: 'name', direction: 'desc' })
    expect(parseSort('name')).toEqual({ field: 'name', direction: 'asc' })
    expect(parseSort(undefined)).toBeUndefined()
  })
  it('nextSort: asc → desc → tanpa sort; kolom lain mulai dari asc', () => {
    expect(nextSort(undefined, 'name')).toBe('name,asc')
    expect(nextSort('name,asc', 'name')).toBe('name,desc')
    expect(nextSort('name,desc', 'name')).toBeUndefined()
    expect(nextSort('name,desc', 'code')).toBe('code,asc')
  })
})
