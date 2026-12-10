import '@tanstack/react-query'

declare module '@tanstack/react-query' {
  interface Register {
    mutationMeta: {
      /** true = jangan tampilkan toast error otomatis (lihat App.tsx). */
      silentError?: boolean
    }
  }
}
