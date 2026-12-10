export const id = {
  'common.loading': 'Memuat…',
  'common.backHome': 'Kembali ke beranda',
  'common.retry': 'Coba lagi',
  'auth.login.title': 'Masuk',
  'auth.login.username': 'Username',
  'auth.login.usernamePlaceholder': 'Username, NIM/NIP, atau email',
  'auth.login.password': 'Kata sandi',
  'auth.login.passwordPlaceholder': 'Masukkan kata sandi',
  'auth.login.submit': 'Masuk',
  'auth.login.submitting': 'Memproses…',
  'notFound.title': 'Halaman tidak ditemukan',
} as const

export type MessageKey = keyof typeof id
