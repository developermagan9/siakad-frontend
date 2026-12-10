import { act, renderHook } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { useAsyncAction } from '@/shared/hooks/use-async-action'

describe('useAsyncAction', () => {
  it('mengabaikan panggilan kedua selama aksi berjalan', async () => {
    let finish!: () => void
    const action = vi.fn(() => new Promise<void>((r) => (finish = r)))
    const { result } = renderHook(() => useAsyncAction(action))

    let first!: Promise<unknown>
    act(() => {
      first = result.current.run()
      void result.current.run()
    })
    expect(result.current.isRunning).toBe(true)
    expect(action).toHaveBeenCalledTimes(1)

    await act(async () => {
      finish()
      await first
    })
    expect(result.current.isRunning).toBe(false)
  })

  it('menyimpan error dan tetap melempar', async () => {
    const boom = new Error('gagal')
    const { result } = renderHook(() => useAsyncAction(() => Promise.reject(boom)))
    await act(async () => {
      await expect(result.current.run()).rejects.toBe(boom)
    })
    expect(result.current.error).toBe(boom)
    expect(result.current.isRunning).toBe(false)
  })
})
