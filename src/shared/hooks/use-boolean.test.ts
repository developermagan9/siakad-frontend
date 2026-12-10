import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useBoolean } from '@/shared/hooks/use-boolean'

describe('useBoolean', () => {
  it('setTrue / setFalse / toggle', () => {
    const { result } = renderHook(() => useBoolean())
    expect(result.current.value).toBe(false)
    act(() => result.current.setTrue())
    expect(result.current.value).toBe(true)
    act(() => result.current.toggle())
    expect(result.current.value).toBe(false)
    act(() => result.current.setValue(true))
    act(() => result.current.setFalse())
    expect(result.current.value).toBe(false)
  })

  it('setter stabil antar-render', () => {
    const { result, rerender } = renderHook(() => useBoolean(true))
    const { setTrue, toggle } = result.current
    act(() => result.current.toggle())
    rerender()
    expect(result.current.setTrue).toBe(setTrue)
    expect(result.current.toggle).toBe(toggle)
  })
})
