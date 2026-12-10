import { id, type MessageKey } from '@/shared/i18n/id'

/** i18n minimal (default bahasa Indonesia); ganti dengan library i18n bila bahasa lain dibutuhkan. */
export function t(key: MessageKey): string {
  return id[key]
}
