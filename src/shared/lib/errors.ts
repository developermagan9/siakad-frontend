import { ApiError } from '@/shared/api/client'

/** Pesan yang aman ditampilkan ke pengguna untuk error apa pun. */
export function errorMessage(error: unknown, fallback = 'Terjadi kesalahan. Silakan coba lagi.') {
  if (error instanceof ApiError) {
    if (error.status === 401) return 'Sesi Anda telah berakhir. Silakan masuk kembali.'
    // 403 dari backend membawa alasan spesifik (mis. tidak boleh mengubah akun sendiri).
    if (error.status === 403) return error.detail ?? 'Anda tidak memiliki akses untuk tindakan ini.'
    if (error.status >= 500) return 'Server sedang bermasalah. Silakan coba beberapa saat lagi.'
    return error.detail ?? error.message ?? fallback
  }
  // fetch() melempar TypeError saat jaringan putus / server tidak terjangkau.
  if (error instanceof TypeError) return 'Tidak dapat terhubung ke server. Periksa koneksi Anda.'
  return fallback
}
