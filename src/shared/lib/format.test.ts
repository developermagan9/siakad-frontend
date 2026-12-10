import { describe, expect, it } from 'vitest'
import { describeUserAgent, formatRelative, initials } from '@/shared/lib/format'

describe('format', () => {
  it('describes common user agents', () => {
    expect(
      describeUserAgent(
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36',
      ),
    ).toBe('Chrome di Windows')
    expect(
      describeUserAgent(
        'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Version/17.0 Mobile/15E148 Safari/604.1',
      ),
    ).toBe('Safari di iOS')
    expect(describeUserAgent(null)).toBe('Perangkat tidak dikenal')
  })

  it('formats relative times', () => {
    const now = Date.parse('2026-12-10T08:00:00Z')
    expect(formatRelative('2026-12-10T07:59:50Z', now)).toBe('baru saja')
    expect(formatRelative('2026-12-10T07:55:00Z', now)).toBe('5 menit yang lalu')
    expect(formatRelative(null, now)).toBe('—')
  })

  it('builds initials', () => {
    expect(initials('Ani Wijaya')).toBe('AW')
    expect(initials('superadmin')).toBe('SU')
  })
})
