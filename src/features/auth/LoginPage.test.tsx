import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AuthContext, type AuthContextValue } from '@/app/auth/authContext'
import { LoginPage } from '@/features/auth/LoginPage'
import { resolveRedirectTarget } from '@/features/auth/redirect'
import { ApiError } from '@/shared/api/client'

function renderLoginPage(authOverrides: Partial<AuthContextValue> = {}, initialEntry = '/login') {
  const queryClient = new QueryClient({
    defaultOptions: { mutations: { retry: false }, queries: { retry: false } },
  })
  const authValue: AuthContextValue = {
    user: null,
    isAuthenticated: false,
    isInitializing: false,
    login: vi.fn(),
    logout: vi.fn(),
    refreshUser: vi.fn(),
    hasRole: () => false,
    hasPermission: () => false,
    ...authOverrides,
  }
  return {
    authValue,
    ...render(
      <QueryClientProvider client={queryClient}>
        <AuthContext.Provider value={authValue}>
          <MemoryRouter initialEntries={[initialEntry]}>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/" element={<div>Home Page</div>} />
              <Route path="/pengguna" element={<div>Users Page</div>} />
            </Routes>
          </MemoryRouter>
        </AuthContext.Provider>
      </QueryClientProvider>,
    ),
  }
}

describe('LoginPage', () => {
  afterEach(() => cleanup())

  it('renders campus logo and banner image in split layout', () => {
    renderLoginPage()

    expect(screen.getByAltText('Universitas Sanata Dharma')).toBeInTheDocument()
    expect(screen.getByAltText('Kampus Universitas Sanata Dharma')).toBeInTheDocument()
  })

  it('validates required username and password before submitting', async () => {
    const loginMock = vi.fn()
    renderLoginPage({ login: loginMock })

    fireEvent.click(screen.getByRole('button', { name: 'Masuk' }))

    expect(await screen.findByText('Username wajib diisi')).toBeInTheDocument()
    expect(screen.getByText('Kata sandi wajib diisi')).toBeInTheDocument()
    expect(loginMock).not.toHaveBeenCalled()
  })

  it('submits credentials and redirects home on success', async () => {
    const loginMock = vi.fn().mockResolvedValue({
      id: 'u-1',
      username: '2024000001',
      fullName: 'Super Admin',
      email: null,
      roles: [{ id: 'r-1', code: 'SUPER_ADMIN', name: 'Super Admin' }],
      permissions: ['user:read'],
      mustChangePassword: false,
    })
    renderLoginPage({ login: loginMock })

    fireEvent.change(screen.getByLabelText('Username'), {
      target: { value: '2024000001' },
    })
    fireEvent.change(screen.getByLabelText('Kata sandi'), {
      target: { value: 'contoh-sandi-uji1' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Masuk' }))

    await waitFor(() => {
      expect(loginMock).toHaveBeenCalledWith(
        { username: '2024000001', password: 'contoh-sandi-uji1' },
        expect.anything(),
      )
    })
    expect(await screen.findByText('Home Page')).toBeInTheDocument()
  })

  it('shows server error alert when credentials are invalid', async () => {
    const loginMock = vi.fn().mockRejectedValue(
      new ApiError(401, 'Autentikasi gagal', {
        code: 'AUTH_INVALID_CREDENTIALS',
        detail: 'Username atau kata sandi salah.',
      }),
    )
    renderLoginPage({ login: loginMock })

    fireEvent.change(screen.getByLabelText('Username'), {
      target: { value: '2024000001' },
    })
    fireEvent.change(screen.getByLabelText('Kata sandi'), {
      target: { value: 'wrong' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Masuk' }))

    expect(await screen.findByText('Username atau kata sandi salah.')).toBeInTheDocument()
  })

  it('returns to the page in ?next after login', async () => {
    const loginMock = vi.fn().mockResolvedValue({})
    renderLoginPage({ login: loginMock }, '/login?next=%2Fpengguna')
    fireEvent.change(screen.getByLabelText('Username'), { target: { value: 'admin' } })
    fireEvent.change(screen.getByLabelText('Kata sandi'), { target: { value: 'Rahasia123' } })
    fireEvent.click(screen.getByRole('button', { name: 'Masuk' }))
    expect(await screen.findByText('Users Page')).toBeInTheDocument()
  })

  it('links to the forgot password page', () => {
    renderLoginPage()
    expect(screen.getByRole('link', { name: 'Lupa kata sandi?' })).toHaveAttribute(
      'href',
      '/lupa-password',
    )
  })
})

describe('resolveRedirectTarget', () => {
  it.each([
    [null, '/'],
    ['/pengguna?page=2', '/pengguna?page=2'],
    ['https://evil.example', '/'],
    ['//evil.example', '/'],
    ['/\\evil.example', '/'],
    ['/login', '/'],
  ])('%s → %s', (next, expected) => {
    expect(resolveRedirectTarget(next)).toBe(expected)
  })
})
