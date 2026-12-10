import createClient, { type Middleware } from 'openapi-fetch'
import { getAccessToken, triggerSessionRefresh } from '@/app/auth/tokenStore'
import type { paths } from '@/shared/api/schema'

const AUTH_PREFIX = '/api/v1/auth/'

function isAuthPath(url: string): boolean {
  try {
    return new URL(url, window.location.origin).pathname.startsWith(AUTH_PREFIX)
  } catch {
    return url.includes(AUTH_PREFIX)
  }
}

/** Salinan request (termasuk body) per id, agar request bisa diulang setelah sesi diperbarui. */
const pending = new Map<string, Request>()

const authMiddleware: Middleware = {
  onRequest({ request, id }) {
    const token = getAccessToken()
    if (token && !isAuthPath(request.url) && !request.headers.has('Authorization')) {
      request.headers.set('Authorization', `Bearer ${token}`)
    }
    if (!isAuthPath(request.url)) pending.set(id, request.clone())
    return request
  },
  async onResponse({ request, response, id }) {
    const copy = pending.get(id)
    pending.delete(id)
    if (response.status !== 401 || !copy || isAuthPath(request.url)) return response

    // Access token kedaluwarsa (15 menit): perbarui sesi sekali, lalu ulangi request yang sama,
    // termasuk POST/PUT/PATCH (body diambil dari salinan).
    const nextToken = await triggerSessionRefresh()
    if (!nextToken) return response
    const retry = new Request(copy, { headers: new Headers(copy.headers) })
    retry.headers.set('Authorization', `Bearer ${nextToken}`)
    return fetch(retry)
  },
  onError({ id }) {
    pending.delete(id)
  },
}

/**
 * Klien API ber-tipe, dari OpenAPI backend (`pnpm gen:api`). Base URL kosong = origin yang sama
 * (dev: proxy Vite; produksi: reverse proxy), sehingga cookie refresh token tetap first-party.
 */
export const api = createClient<paths>({
  baseUrl: '',
  credentials: 'include',
})

api.use(authMiddleware)

export type FieldError = { field: string; message: string }

/**
 * Error RFC 7807 dari backend (dokumen 06, 6.3). `code` stabil dan dipakai untuk pesan/i18n;
 * `fieldErrors` dipetakan ke form lewat `applyServerErrors`; `traceId` ditampilkan agar pengguna
 * bisa melapor ke dukungan.
 */
export class ApiError extends Error {
  readonly status: number
  readonly code?: string
  readonly detail?: string
  readonly traceId?: string
  readonly fieldErrors: FieldError[]

  constructor(
    status: number,
    message: string,
    options: { code?: string; detail?: string; traceId?: string; fieldErrors?: FieldError[] } = {},
  ) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = options.code
    this.detail = options.detail
    this.traceId = options.traceId
    this.fieldErrors = options.fieldErrors ?? []
  }

  static from(response: Response, body: unknown): ApiError {
    const problem = (body ?? {}) as {
      title?: string
      detail?: string
      code?: string
      traceId?: string
      errors?: FieldError[]
    }
    return new ApiError(response.status, problem.title ?? response.statusText ?? 'Request gagal', {
      code: problem.code,
      detail: problem.detail,
      traceId: problem.traceId,
      fieldErrors: Array.isArray(problem.errors) ? problem.errors : [],
    })
  }
}

/**
 * Jalankan panggilan openapi-fetch dan kembalikan `data`, atau lempar ApiError.
 *
 *   const users = await unwrap(api.GET('/api/v1/users', { params: { query } }))
 */
export async function unwrap<T>(
  call: Promise<{ data?: T; error?: unknown; response: Response }>,
): Promise<T> {
  const { data, error, response } = await call
  if (!response.ok) throw ApiError.from(response, error)
  return data as T
}
