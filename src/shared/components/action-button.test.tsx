import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ActionButton } from '@/shared/components/action-button'
import { ConfirmProvider } from '@/shared/components/confirm/confirm-provider'
import { LoadingButton } from '@/shared/components/loading-button'
import { notify } from '@/shared/lib/notify'

vi.mock('@/shared/lib/notify', () => ({ notify: { success: vi.fn(), error: vi.fn() } }))

describe('LoadingButton', () => {
  it('disabled + aria-busy + teks loading saat loading', () => {
    render(
      <LoadingButton loading loadingText="Menyimpan…">
        Simpan
      </LoadingButton>,
    )
    const button = screen.getByRole('button', { name: /Menyimpan/ })
    expect(button).toBeDisabled()
    expect(button).toHaveAttribute('aria-busy', 'true')
  })
})

describe('ActionButton', () => {
  beforeEach(() => vi.clearAllMocks())

  it('minta konfirmasi; batal = aksi tidak jalan', async () => {
    const action = vi.fn(() => Promise.resolve())
    render(
      <ConfirmProvider>
        <ActionButton onAction={action} confirm={{ title: 'Hapus data?' }}>
          Hapus
        </ActionButton>
      </ConfirmProvider>,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Hapus' }))
    expect(await screen.findByText('Hapus data?')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Batal' }))
    await waitFor(() => expect(screen.queryByText('Hapus data?')).not.toBeInTheDocument())
    expect(action).not.toHaveBeenCalled()
  })

  it('konfirmasi → aksi jalan → toast sukses; error → toast error', async () => {
    const action = vi.fn(() => Promise.resolve())
    const { rerender } = render(
      <ConfirmProvider>
        <ActionButton onAction={action} confirm={{ title: 'Lanjut?' }} successMessage="Berhasil">
          Proses
        </ActionButton>
      </ConfirmProvider>,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Proses' }))
    fireEvent.click(await screen.findByRole('button', { name: 'Ya, lanjutkan' }))
    await waitFor(() => expect(notify.success).toHaveBeenCalledWith('Berhasil'))
    expect(action).toHaveBeenCalledTimes(1)

    const boom = new Error('x')
    rerender(
      <ConfirmProvider>
        <ActionButton onAction={() => Promise.reject(boom)}>Proses</ActionButton>
      </ConfirmProvider>,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Proses' }))
    await waitFor(() => expect(notify.error).toHaveBeenCalledWith(boom))
  })
})
