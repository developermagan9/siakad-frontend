/**
 * Access token hanya disimpan di memori (tidak pernah di localStorage/sessionStorage), sehingga
 * tidak bisa dicuri lewat XSS dari storage. Refresh token dipegang browser sebagai cookie HttpOnly
 * dan tidak bisa dibaca JavaScript sama sekali.
 */
let accessToken: string | null = null
let refreshHandler: (() => Promise<string | null>) | null = null

export function getAccessToken(): string | null {
  return accessToken
}

export function setAccessToken(token: string | null): void {
  accessToken = token
}

export function clearAccessToken(): void {
  accessToken = null
}

export function registerRefreshHandler(handler: (() => Promise<string | null>) | null): void {
  refreshHandler = handler
}

/** Minta AuthProvider memperbarui sesi; null bila sesi sudah tidak bisa dipulihkan. */
export async function triggerSessionRefresh(): Promise<string | null> {
  if (!refreshHandler) return null
  return refreshHandler()
}
