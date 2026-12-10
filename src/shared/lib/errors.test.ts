import { describe, expect, it } from 'vitest'
import { ApiError } from '@/shared/api/client'
import { errorMessage } from '@/shared/lib/errors'

describe('errorMessage', () => {
  it('memetakan status dan detail RFC 7807 ke pesan yang aman ditampilkan', () => {
    expect(errorMessage(new ApiError(422, 'Prasyarat', { detail: 'IF201 belum lulus' }))).toBe(
      'IF201 belum lulus',
    )
    expect(errorMessage(new ApiError(403, 'Forbidden'))).toMatch(/tidak memiliki akses/)
    expect(errorMessage(new ApiError(500, 'Internal'))).toMatch(/Server sedang bermasalah/)
    expect(errorMessage(new TypeError('Failed to fetch'))).toMatch(/Tidak dapat terhubung/)
    expect(errorMessage('aneh')).toMatch(/Terjadi kesalahan/)
  })
})
