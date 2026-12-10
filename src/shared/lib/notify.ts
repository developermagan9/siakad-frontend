import { toast, type ExternalToast } from 'sonner'
import { ApiError } from '@/shared/api/client'
import { errorMessage } from '@/shared/lib/errors'

/**
 * Toast standar aplikasi (di atas sonner). Pakai ini, bukan `toast` langsung, supaya pesan error
 * konsisten dan kode referensi (traceId) selalu ikut tampil.
 *
 *   notify.success('Data tersimpan')
 *   notify.error(err)                       // ApiError / error apa pun
 *   notify.promise(simpan(), { loading: 'Menyimpan…', success: 'Tersimpan' })
 */
export const notify = {
  success: (message: string, options?: ExternalToast) => toast.success(message, options),
  info: (message: string, options?: ExternalToast) => toast.info(message, options),
  warning: (message: string, options?: ExternalToast) => toast.warning(message, options),
  error: (error: unknown, options?: ExternalToast) => {
    const message = typeof error === 'string' ? error : errorMessage(error)
    const traceId = error instanceof ApiError ? error.traceId : undefined
    return toast.error(message, {
      description: traceId ? `Kode referensi: ${traceId}` : undefined,
      ...options,
    })
  },
  promise: <T>(
    promise: Promise<T>,
    messages: { loading: string; success: string | ((data: T) => string); error?: string },
  ) =>
    toast.promise(promise, {
      loading: messages.loading,
      success: messages.success,
      error: (err: unknown) => messages.error ?? errorMessage(err),
    }),
  dismiss: (id?: string | number) => toast.dismiss(id),
}
