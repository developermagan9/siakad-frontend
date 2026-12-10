import { createContext, useContext, type ReactNode } from 'react'

export type ConfirmOptions = {
  title: string
  description?: ReactNode
  confirmText?: string
  cancelText?: string
  /** Tombol konfirmasi berwarna merah (hapus, kunci nilai, dll.). */
  destructive?: boolean
}

export const ConfirmContext = createContext<((options: ConfirmOptions) => Promise<boolean>) | null>(
  null,
)

/**
 * Dialog konfirmasi secara imperatif, tanpa state dialog di setiap komponen.
 *
 *   const confirm = useConfirm()
 *   if (await confirm({ title: 'Hapus fakultas?', destructive: true })) hapus()
 */
export function useConfirm() {
  const confirm = useContext(ConfirmContext)
  if (!confirm) throw new Error('useConfirm harus dipakai di dalam <ConfirmProvider>')
  return confirm
}
