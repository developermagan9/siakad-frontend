import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { z } from 'zod'
import { ApiError } from '@/shared/api/client'
import { applyServerErrors, useZodForm } from '@/shared/lib/form'

const schema = z.object({ code: z.string().min(1, 'Wajib diisi'), name: z.string() })

describe('form helpers', () => {
  it('useZodForm memvalidasi dengan skema Zod', async () => {
    const { result } = renderHook(() =>
      useZodForm(schema, { defaultValues: { code: '', name: '' } }),
    )
    let valid = true
    await act(async () => {
      valid = await result.current.trigger()
    })
    expect(valid).toBe(false)
    expect(result.current.getFieldState('code').error?.message).toBe('Wajib diisi')
  })

  it('applyServerErrors memasang error field dari ApiError; field tak dikenal diabaikan', () => {
    const { result } = renderHook(() =>
      useZodForm(schema, { defaultValues: { code: '', name: '' } }),
    )
    const error = new ApiError(422, 'Validasi gagal', {
      fieldErrors: [
        { field: 'code', message: 'Kode sudah dipakai' },
        { field: 'unknown', message: 'x' },
      ],
    })
    let applied = false
    act(() => {
      applied = applyServerErrors(result.current, error)
    })
    expect(applied).toBe(true)
    expect(result.current.getFieldState('code').error?.message).toBe('Kode sudah dipakai')
    expect(applyServerErrors(result.current, new Error('lain'))).toBe(false)
  })
})
