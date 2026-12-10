import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AuthContext, type AuthContextValue, type UserInfo } from '@/app/auth/authContext'
import { GuestOnly, RequireAuth, RequirePermission } from '@/app/auth/AuthGuards'

const baseUser: UserInfo = {
  id: 'u-1',
  username: 'operator1',
  email: null,
  fullName: 'Operator',
  roles: [],
  permissions: ['user:read'],
  mustChangePassword: false,
  studentId: null,
}

function renderAt(path: string, user: UserInfo | null) {
  const auth: AuthContextValue = {
    user,
    isAuthenticated: !!user,
    isInitializing: false,
    login: vi.fn(),
    logout: vi.fn(),
    refreshUser: vi.fn(),
    hasRole: () => false,
    hasPermission: (p) => !!user?.permissions.includes(p),
  }
  return render(
    <AuthContext.Provider value={auth}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route element={<GuestOnly />}>
            <Route path="/login" element={<div>Login Page</div>} />
          </Route>
          <Route element={<RequireAuth />}>
            <Route path="/ganti-password" element={<div>Change Password Page</div>} />
            <Route path="/" element={<div>Home Page</div>} />
            <Route
              path="/peran"
              element={
                <RequirePermission permission="role:read">
                  <div>Roles Page</div>
                </RequirePermission>
              }
            />
            <Route
              path="/pengguna"
              element={
                <RequirePermission permission="user:read">
                  <div>Users Page</div>
                </RequirePermission>
              }
            />
          </Route>
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  )
}

describe('AuthGuards', () => {
  afterEach(() => cleanup())

  it('sends guests to login', () => {
    renderAt('/pengguna', null)
    expect(screen.getByText('Login Page')).toBeInTheDocument()
  })

  it('returns a signed-in user from /login to ?next', () => {
    renderAt('/login?next=%2Fpengguna', baseUser)
    expect(screen.getByText('Users Page')).toBeInTheDocument()
  })

  it('ignores an external ?next', () => {
    renderAt('/login?next=https%3A%2F%2Fevil.example', baseUser)
    expect(screen.getByText('Home Page')).toBeInTheDocument()
  })

  it('forces a temporary password to be changed first', () => {
    renderAt('/pengguna', { ...baseUser, mustChangePassword: true })
    expect(screen.getByText('Change Password Page')).toBeInTheDocument()
  })

  it('shows Akses ditolak without the permission', () => {
    renderAt('/peran', baseUser)
    expect(screen.getByText('Akses ditolak')).toBeInTheDocument()
  })
})
