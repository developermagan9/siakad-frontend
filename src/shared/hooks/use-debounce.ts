import { useEffect, useMemo, useRef, useState } from 'react'

/** Nilai yang baru berubah setelah `delay` ms tanpa perubahan (mis. kata kunci pencarian). */
export function useDebouncedValue<T>(value: T, delay = 400): T {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(id)
  }, [value, delay])
  return debounced
}

/**
 * Fungsi yang baru dijalankan setelah `delay` ms sejak panggilan terakhir. Selalu memakai versi
 * `callback` terbaru. Punya `.cancel()` dan `.flush()`.
 */
export function useDebouncedCallback<Args extends unknown[]>(
  callback: (...args: Args) => void,
  delay = 400,
) {
  const callbackRef = useRef(callback)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const pending = useRef<Args | undefined>(undefined)

  useEffect(() => {
    callbackRef.current = callback
  }, [callback])
  useEffect(() => () => clearTimeout(timer.current), [])

  return useMemo(() => {
    const debounced = (...args: Args) => {
      pending.current = args
      clearTimeout(timer.current)
      timer.current = setTimeout(() => {
        pending.current = undefined
        callbackRef.current(...args)
      }, delay)
    }
    debounced.cancel = () => {
      clearTimeout(timer.current)
      pending.current = undefined
    }
    debounced.flush = () => {
      if (!pending.current) return
      clearTimeout(timer.current)
      const args = pending.current
      pending.current = undefined
      callbackRef.current(...args)
    }
    return debounced
  }, [delay])
}
