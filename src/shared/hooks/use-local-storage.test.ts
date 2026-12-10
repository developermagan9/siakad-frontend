import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { useLocalStorage } from '@/shared/hooks/use-local-storage'

describe('useLocalStorage', () => {
  beforeEach(() => localStorage.clear())

  it('membaca default, menyimpan JSON, dan sinkron antar-hook dengan key sama', () => {
    const a = renderHook(() => useLocalStorage('pref', { size: 20 }))
    const b = renderHook(() => useLocalStorage('pref', { size: 20 }))
    expect(a.result.current[0]).toEqual({ size: 20 })

    act(() => a.result.current[1]((prev) => ({ size: prev.size * 2 })))
    expect(JSON.parse(localStorage.getItem('pref')!)).toEqual({ size: 40 })
    expect(b.result.current[0]).toEqual({ size: 40 })

    act(() => a.result.current[2]())
    expect(b.result.current[0]).toEqual({ size: 20 })
  })

  it('nilai rusak di storage jatuh ke default', () => {
    localStorage.setItem('bad', '{tidak-json')
    const { result } = renderHook(() => useLocalStorage('bad', 1))
    expect(result.current[0]).toBe(1)
  })
})
