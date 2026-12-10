import { useQueryClient } from '@tanstack/react-query'
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { AuthContext, type LoginPayload, type UserInfo } from '@/app/auth/authContext'
import {
  clearAccessToken,
  getAccessToken,
  registerRefreshHandler,
  setAccessToken,
} from '@/app/auth/tokenStore'
import { api, ApiError, unwrap } from '@/shared/api/client'

const CHANNEL = 'siakad-auth'
const REFRESH_LOCK = 'siakad-auth-refresh'

type AuthMessage = { type: 'logout' } | { type: 'login' }

/**
 * Sesi login di browser.
 *
 * - Saat aplikasi dibuka, sesi dipulihkan dari cookie refresh token (`POST /auth/refresh`).
 * - Refresh dibuat satu per satu di SEMUA tab (Web Locks API): backend memutar refresh token setiap
 *   kali dipakai, dan token lama yang dipakai lagi dianggap dicuri. Bila tetap bentrok, backend
 *   menjawab 409 AUTH_REFRESH_STALE dan permintaan cukup diulang.
 * - Login/logout di satu tab diteruskan ke tab lain lewat BroadcastChannel.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [user, setUser] = useState<UserInfo | null>(null)
  const [isInitializing, setIsInitializing] = useState(true)
  const inflight = useRef<Promise<string | null> | null>(null)
  const channel = useRef<BroadcastChannel | null>(null)

  const clearSession = useCallback(() => {
    clearAccessToken()
    setUser(null)
    queryClient.clear()
  }, [queryClient])

  const refreshSession = useCallback((): Promise<string | null> => {
    if (inflight.current) return inflight.current

    const attempt = async (): Promise<string | null> => {
      for (let i = 0; i < 2; i++) {
        const { data, error, response } = await api.POST('/api/v1/auth/refresh')
        if (response.ok && data) {
          setAccessToken(data.accessToken)
          setUser(data.user)
          return data.accessToken
        }
        const err = ApiError.from(response, error)
        // Tab lain baru saja memutar token; cookie terbaru sudah ada di browser, ulangi sekali.
        if (err.code === 'AUTH_REFRESH_STALE' && i === 0) {
          await new Promise((resolve) => setTimeout(resolve, 250))
          continue
        }
        break
      }
      clearAccessToken()
      setUser(null)
      return null
    }

    const run = async () => {
      try {
        return 'locks' in navigator && navigator.locks
          ? await navigator.locks.request(REFRESH_LOCK, attempt)
          : await attempt()
      } catch {
        clearAccessToken()
        setUser(null)
        return null
      } finally {
        inflight.current = null
      }
    }
    inflight.current = run()
    return inflight.current
  }, [])

  useEffect(() => {
    registerRefreshHandler(refreshSession)
    return () => registerRefreshHandler(null)
  }, [refreshSession])

  useEffect(() => {
    let active = true
    void refreshSession().finally(() => {
      if (active) setIsInitializing(false)
    })
    return () => {
      active = false
    }
  }, [refreshSession])

  useEffect(() => {
    if (typeof BroadcastChannel === 'undefined') return
    const bc = new BroadcastChannel(CHANNEL)
    channel.current = bc
    bc.onmessage = (event: MessageEvent<AuthMessage>) => {
      if (event.data?.type === 'logout') clearSession()
      if (event.data?.type === 'login' && !getAccessToken()) void refreshSession()
    }
    return () => {
      bc.close()
      channel.current = null
    }
  }, [clearSession, refreshSession])

  const login = useCallback(
    async (payload: LoginPayload): Promise<UserInfo> => {
      const { data, error, response } = await api.POST('/api/v1/auth/login', { body: payload })
      if (!response.ok || !data) throw ApiError.from(response, error)
      queryClient.clear()
      setAccessToken(data.accessToken)
      setUser(data.user)
      channel.current?.postMessage({ type: 'login' } satisfies AuthMessage)
      return data.user
    },
    [queryClient],
  )

  const logout = useCallback(async (): Promise<void> => {
    const token = getAccessToken()
    try {
      await api.POST('/api/v1/auth/logout', {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      })
    } catch {
      // Sesi lokal tetap dibersihkan walaupun jaringan gagal.
    } finally {
      clearSession()
      channel.current?.postMessage({ type: 'logout' } satisfies AuthMessage)
    }
  }, [clearSession])

  const refreshUser = useCallback(async () => {
    const me = await unwrap(api.GET('/api/v1/me'))
    setUser(me)
  }, [])

  const hasRole = useCallback(
    (roleCode: string) => !!user?.roles.some((r) => r.code === roleCode),
    [user],
  )

  const hasPermission = useCallback(
    (permissionCode: string) => !!user?.permissions.includes(permissionCode),
    [user],
  )

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: !!user,
      isInitializing,
      login,
      logout,
      refreshUser,
      hasRole,
      hasPermission,
    }),
    [user, isInitializing, login, logout, refreshUser, hasRole, hasPermission],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
