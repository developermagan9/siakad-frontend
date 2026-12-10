import { createContext } from 'react'
import type { components } from '@/shared/api/schema'

export type UserInfo = components['schemas']['UserInfo']
export type LoginPayload = components['schemas']['LoginRequest']

export type AuthContextValue = {
  user: UserInfo | null
  isAuthenticated: boolean
  isInitializing: boolean
  login: (payload: LoginPayload) => Promise<UserInfo>
  logout: () => Promise<void>
  /** Muat ulang profil (/me), mis. setelah mengganti kata sandi. */
  refreshUser: () => Promise<void>
  hasRole: (roleCode: string) => boolean
  /** Izin efektif dari backend (Super Admin sudah berisi semua izin). */
  hasPermission: (permissionCode: string) => boolean
}

export const AuthContext = createContext<AuthContextValue | null>(null)
