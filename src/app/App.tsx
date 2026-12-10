import { MutationCache, QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ThemeProvider } from 'next-themes'
import { RouterProvider } from 'react-router'
import { AuthProvider } from '@/app/auth/AuthProvider'
import { router } from '@/app/router'
import { ApiError } from '@/shared/api/client'
import { ConfirmProvider } from '@/shared/components/confirm/confirm-provider'
import { notify } from '@/shared/lib/notify'
import { Toaster } from '@/shared/ui/sonner'
import { TooltipProvider } from '@/shared/ui/tooltip'

const queryClient = new QueryClient({
  // Error setiap mutation otomatis tampil sebagai toast. Matikan per mutation dengan
  // `meta: { silentError: true }` bila error ditangani sendiri (mis. dipetakan ke field form).
  mutationCache: new MutationCache({
    onError: (error, _vars, _ctx, mutation) => {
      if (!mutation.meta?.silentError) notify.error(error)
    },
  }),
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      // Error 4xx (izin, validasi, tidak ditemukan) tidak akan berubah dengan mengulang.
      retry: (count, err) => !(err instanceof ApiError && err.status < 500) && count < 1,
      refetchOnWindowFocus: false,
    },
  },
})

export function App() {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="light"
      storageKey="siakad-theme"
      disableTransitionOnChange
      // SPA: script anti-flash milik next-themes tidak pernah dieksekusi React 19 di klien
      // (dan memicu peringatan). Tandai sebagai data block; anti-flash ada di index.html.
      scriptProps={{ type: 'application/json' }}
    >
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <ConfirmProvider>
            <AuthProvider>
              <RouterProvider router={router} />
            </AuthProvider>
          </ConfirmProvider>
          <Toaster richColors position="top-right" />
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  )
}
