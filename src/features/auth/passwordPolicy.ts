/**
 * Kebijakan kata sandi, cermin dari siakad-backend `pkg/password/policy.go`. Backend tetap
 * memeriksa ulang; di sini hanya agar pengguna langsung tahu syaratnya.
 */
export const PASSWORD_MIN = 8
export const PASSWORD_MAX = 128

const COMMON = new Set([
  'password1',
  'password123',
  'passw0rd',
  'qwerty123',
  'abc12345',
  'admin123',
  'admin12345',
  '12345678a',
  'a12345678',
  'iloveyou1',
  'welcome1',
  'letmein1',
  'superadmin1',
  'sanatadharma1',
  'usd12345',
])

export type PasswordRule = { id: string; label: string; ok: boolean }

/** Daftar syarat untuk ditampilkan sebagai checklist. */
export function passwordRules(password: string, username = ''): PasswordRule[] {
  const user = username.trim().toLowerCase()
  const length = [...password].length
  return [
    {
      id: 'length',
      label: `${PASSWORD_MIN}–${PASSWORD_MAX} karakter`,
      ok: length >= PASSWORD_MIN && length <= PASSWORD_MAX,
    },
    { id: 'letter', label: 'Mengandung huruf', ok: /\p{L}/u.test(password) },
    { id: 'digit', label: 'Mengandung angka', ok: /\p{Nd}/u.test(password) },
    {
      id: 'username',
      label: 'Tidak memuat username',
      ok: password.length > 0 && (user.length < 3 || !password.toLowerCase().includes(user)),
    },
  ]
}

/** Pesan error pertama (sama dengan backend), atau null bila kata sandi memenuhi syarat. */
export function passwordError(password: string, username = ''): string | null {
  const length = [...password].length
  if (length < PASSWORD_MIN) return 'Kata sandi minimal 8 karakter.'
  if (length > PASSWORD_MAX) return 'Kata sandi maksimal 128 karakter.'
  if (!/\p{L}/u.test(password) || !/\p{Nd}/u.test(password)) {
    return 'Kata sandi harus mengandung huruf dan angka.'
  }
  const user = username.trim().toLowerCase()
  if (user.length >= 3 && password.toLowerCase().includes(user)) {
    return 'Kata sandi tidak boleh mengandung username.'
  }
  if (COMMON.has(password.toLowerCase())) {
    return 'Kata sandi terlalu mudah ditebak. Gunakan kombinasi lain.'
  }
  return null
}
