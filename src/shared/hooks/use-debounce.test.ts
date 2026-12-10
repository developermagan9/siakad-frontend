import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useDebouncedCallback, useDebouncedValue } from '@/shared/hooks/use-debounce'

describe('debounce', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('useDebouncedValue baru berubah setelah jeda', () => {
    const { result, rerender } = renderHook(({ v }) => useDebouncedValue(v, 300), {
      initialProps: { v: 'a' },
    })
    rerender({ v: 'ab' })
    rerender({ v: 'abc' })
    expect(result.current).toBe('a')
    act(() => vi.advanceTimersByTime(300))
    expect(result.current).toBe('abc')
  })

  it('useDebouncedCallback hanya memanggil sekali dengan argumen terakhir; flush & cancel', () => {
    const fn = vi.fn()
    const { result } = renderHook(() => useDebouncedCallback(fn, 300))
    act(() => {
      result.current('a')
      result.current('ab')
    })
    act(() => vi.advanceTimersByTime(300))
    expect(fn).toHaveBeenCalledTimes(1)
    expect(fn).toHaveBeenLastCalledWith('ab')

    act(() => result.current('x'))
    act(() => result.current.flush())
    expect(fn).toHaveBeenLastCalledWith('x')

    act(() => result.current('y'))
    act(() => result.current.cancel())
    act(() => vi.advanceTimersByTime(1000))
    expect(fn).toHaveBeenCalledTimes(2)
  })
})
