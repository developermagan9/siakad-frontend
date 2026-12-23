import { describe, expect, it } from 'vitest'
import {
  describeUserAgent,
  formatDate,
  formatDateRange,
  formatRelative,
  initials,
} from '@/shared/lib/format'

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

describe('formatDate', () => {
  it('memformat tanggal kalender tanpa bergeser zona waktu', () => {
    expect(formatDate('2026-09-01')).toBe('1 Sep 2026')
    expect(formatDate('2026-12-31')).toBe('31 Des 2026')
    expect(formatDate(null)).toBe('—')
    expect(formatDate('bukan-tanggal')).toBe('—')
    expect(formatDateRange('2026-08-15', '2026-08-31')).toBe('15 Agu 2026 – 31 Agu 2026')
    expect(formatDateRange(null, '2026-08-31', 'Belum diatur')).toBe('Belum diatur')
  })
})
