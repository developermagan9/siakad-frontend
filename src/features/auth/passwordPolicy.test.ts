import { describe, expect, it } from 'vitest'
import { passwordError, passwordRules } from '@/features/auth/passwordPolicy'

describe('passwordPolicy (cermin backend)', () => {
  it.each([
    ['Rahasia123', 'budi', null],
    ['pendek1', 'budi', 'Kata sandi minimal 8 karakter.'],
    ['tanpaangka', 'budi', 'Kata sandi harus mengandung huruf dan angka.'],
    ['12345678', 'budi', 'Kata sandi harus mengandung huruf dan angka.'],
    ['budi2026xx', 'Budi', 'Kata sandi tidak boleh mengandung username.'],
    ['Password123', 'x', 'Kata sandi terlalu mudah ditebak. Gunakan kombinasi lain.'],
  ])('%s / %s', (pw, user, expected) => {
    expect(passwordError(pw, user)).toBe(expected)
  })

  it('reports each rule for the checklist', () => {
    const rules = passwordRules('abc', 'budi')
    expect(rules.find((r) => r.id === 'length')?.ok).toBe(false)
    expect(rules.find((r) => r.id === 'letter')?.ok).toBe(true)
    expect(rules.find((r) => r.id === 'digit')?.ok).toBe(false)
  })
})
