import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Menjalankan aksi async dengan status `isRunning` dan mencegah klik ganda (aksi kedua diabaikan
 * selama yang pertama berjalan). Untuk request yang berhubungan dengan data server, utamakan
 * `useMutation` (TanStack Query); hook ini untuk aksi lokal/sederhana dan dipakai ActionButton.
 */
export function useAsyncAction<Args extends unknown[], R>(action: (...args: Args) => Promise<R>) {
  const [isRunning, setIsRunning] = useState(false)
  const [error, setError] = useState<unknown>(null)
  const running = useRef(false)
  const actionRef = useRef(action)
  useEffect(() => {
    actionRef.current = action
  }, [action])

  const run = useCallback(async (...args: Args): Promise<R | undefined> => {
    if (running.current) return undefined
    running.current = true
    setIsRunning(true)
    setError(null)
    try {
      return await actionRef.current(...args)
    } catch (err) {
      setError(err)
      throw err
    } finally {
      running.current = false
      setIsRunning(false)
    }
  }, [])

  return { run, isRunning, error }
}
