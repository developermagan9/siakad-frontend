import type { ComponentProps } from 'react'
import { Button } from '@/shared/ui/button'
import { Spinner } from '@/shared/ui/spinner'

export type LoadingButtonProps = ComponentProps<typeof Button> & {
  loading?: boolean
  /** Teks pengganti saat loading, mis. "Menyimpan…". Default: teks tombol tetap. */
  loadingText?: string
}

/**
 * Button dengan status loading: spinner, otomatis disabled (cegah klik ganda), dan aria-busy.
 *
 *   <LoadingButton loading={mutation.isPending} loadingText="Menyimpan…">Simpan</LoadingButton>
 */
export function LoadingButton({
  loading = false,
  loadingText,
  disabled,
  children,
  asChild,
  ...props
}: LoadingButtonProps) {
  return (
    <Button
      {...props}
      asChild={asChild}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
    >
      {asChild ? (
        children
      ) : (
        <>
          {loading && <Spinner aria-hidden="true" />}
          {loading && loadingText ? loadingText : children}
        </>
      )}
    </Button>
  )
}
