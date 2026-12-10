import { useConfirm, type ConfirmOptions } from '@/shared/components/confirm/confirm-context'
import { LoadingButton, type LoadingButtonProps } from '@/shared/components/loading-button'
import { useAsyncAction } from '@/shared/hooks/use-async-action'
import { notify } from '@/shared/lib/notify'

export type ActionButtonProps = Omit<LoadingButtonProps, 'onClick' | 'loading'> & {
  /** Aksi async yang dijalankan saat diklik. */
  onAction: () => Promise<unknown>
  /** Bila diisi, minta konfirmasi dulu. */
  confirm?: ConfirmOptions
  /** Toast sukses setelah aksi berhasil. */
  successMessage?: string
  /** Default: error ditampilkan sebagai toast. Set false bila ditangani sendiri. */
  notifyError?: boolean
}

/**
 * Tombol untuk satu aksi: (konfirmasi) → loading → toast sukses/gagal. Klik ganda diabaikan.
 *
 *   <ActionButton
 *     variant="destructive"
 *     confirm={{ title: 'Kunci nilai kelas ini?', destructive: true }}
 *     successMessage="Nilai dikunci"
 *     onAction={() => lockGrades.mutateAsync(sectionId)}
 *   >
 *     Kunci Nilai
 *   </ActionButton>
 */
export function ActionButton({
  onAction,
  confirm: confirmOptions,
  successMessage,
  notifyError = true,
  ...props
}: ActionButtonProps) {
  const confirm = useConfirm()
  const { run, isRunning } = useAsyncAction(onAction)

  async function handleClick() {
    if (confirmOptions && !(await confirm(confirmOptions))) return
    try {
      await run()
      if (successMessage) notify.success(successMessage)
    } catch (error) {
      if (notifyError) notify.error(error)
    }
  }

  return <LoadingButton {...props} loading={isRunning} onClick={handleClick} />
}
