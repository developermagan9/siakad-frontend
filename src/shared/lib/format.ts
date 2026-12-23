const number = new Intl.NumberFormat('id-ID')
const decimal = new Intl.NumberFormat('id-ID', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})
const percent = new Intl.NumberFormat('id-ID', { style: 'percent', maximumFractionDigits: 1 })

export const formatNumber = (n: number) => number.format(n)
export const formatDecimal = (n: number) => decimal.format(n)
/** `ratio` 0..1 → "64,5%" */
export const formatPercent = (ratio: number) => percent.format(ratio)

const dateTime = new Intl.DateTimeFormat('id-ID', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Asia/Jakarta',
})
const timeOnly = new Intl.DateTimeFormat('id-ID', { timeStyle: 'short', timeZone: 'Asia/Jakarta' })
const relative = new Intl.RelativeTimeFormat('id-ID', { numeric: 'auto' })

const dateOnly = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeZone: 'UTC' })

/**
 * Tanggal tanpa jam "YYYY-MM-DD" (kolom DATE) → "1 Sep 2026". Dibaca sebagai tanggal kalender,
 * bukan waktu, sehingga tidak bergeser karena zona waktu.
 */
export function formatDate(date: string | null | undefined, fallback = '—'): string {
  const m = date ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(date) : null
  if (!m) return fallback
  return dateOnly.format(new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]))))
}

/** Rentang tanggal "15 Agu 2026 – 31 Agu 2026", atau fallback bila salah satunya kosong. */
export function formatDateRange(
  start: string | null | undefined,
  end: string | null | undefined,
  fallback = '—',
): string {
  if (!start || !end) return fallback
  return `${formatDate(start)} – ${formatDate(end)}`
}

/** ISO 8601 (UTC) → "10 Des 2026, 08.48" dalam WIB. */
export function formatDateTime(iso: string | null | undefined, fallback = '—'): string {
  if (!iso) return fallback
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? fallback : dateTime.format(d)
}

/** ISO 8601 → "08.48" (WIB). */
export function formatTime(iso: string): string {
  return timeOnly.format(new Date(iso))
}

/** ISO 8601 → "5 menit yang lalu" / "kemarin". */
export function formatRelative(
  iso: string | null | undefined,
  now = Date.now(),
  fallback = '—',
): string {
  if (!iso) return fallback
  const diffSec = Math.round((new Date(iso).getTime() - now) / 1000)
  const abs = Math.abs(diffSec)
  if (abs < 45) return 'baru saja'
  if (abs < 3600) return relative.format(Math.round(diffSec / 60), 'minute')
  if (abs < 86400) return relative.format(Math.round(diffSec / 3600), 'hour')
  if (abs < 30 * 86400) return relative.format(Math.round(diffSec / 86400), 'day')
  return formatDateTime(iso)
}

/** "Ani Wijaya" → "AW". */
export function initials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'U'
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase()
  return `${parts[0]![0] ?? ''}${parts[parts.length - 1]![0] ?? ''}`.toUpperCase()
}

/** User agent → "Chrome di Windows" (cukup untuk mengenali perangkat di daftar sesi). */
export function describeUserAgent(ua: string | null | undefined): string {
  if (!ua) return 'Perangkat tidak dikenal'
  const browser = /Edg\//.test(ua)
    ? 'Edge'
    : /OPR\//.test(ua)
      ? 'Opera'
      : /Firefox\//.test(ua)
        ? 'Firefox'
        : /Chrome\//.test(ua)
          ? 'Chrome'
          : /Safari\//.test(ua)
            ? 'Safari'
            : /curl|Go-http-client|okhttp/i.test(ua)
              ? 'Aplikasi/skrip'
              : 'Browser'
  const os = /Windows/.test(ua)
    ? 'Windows'
    : /Android/.test(ua)
      ? 'Android'
      : /iPhone|iPad|iOS/.test(ua)
        ? 'iOS'
        : /Mac OS X|Macintosh/.test(ua)
          ? 'macOS'
          : /Linux/.test(ua)
            ? 'Linux'
            : ''
  return os ? `${browser} di ${os}` : browser
}
