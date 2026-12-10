import { useCallback, useSyncExternalStore } from 'react'

const EVENT = 'siakad:local-storage'

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw === null ? fallback : (JSON.parse(raw) as T)
  } catch {
    return fallback
  }
}

/**
 * State yang disimpan di localStorage (JSON) dan tersinkron antar-komponen serta antar-tab.
 * Untuk preferensi UI saja (mis. ukuran halaman tabel); JANGAN untuk token atau data pribadi.
 */
export function useLocalStorage<T>(key: string, initialValue: T) {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const handler = (event: Event) => {
        if (event instanceof StorageEvent && event.key !== key) return
        if (event instanceof CustomEvent && event.detail !== key) return
        onChange()
      }
      window.addEventListener('storage', handler)
      window.addEventListener(EVENT, handler)
      return () => {
        window.removeEventListener('storage', handler)
        window.removeEventListener(EVENT, handler)
      }
    },
    [key],
  )
  // Snapshot berupa string mentah agar stabil antar-render (useSyncExternalStore membandingkan ===).
  const raw = useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(key),
    () => null,
  )
  const value = raw === null ? initialValue : read(key, initialValue)

  const setValue = useCallback(
    (next: T | ((prev: T) => T)) => {
      const prev = read(key, initialValue)
      const resolved = typeof next === 'function' ? (next as (p: T) => T)(prev) : next
      localStorage.setItem(key, JSON.stringify(resolved))
      window.dispatchEvent(new CustomEvent(EVENT, { detail: key }))
    },
    [key, initialValue],
  )
  const remove = useCallback(() => {
    localStorage.removeItem(key)
    window.dispatchEvent(new CustomEvent(EVENT, { detail: key }))
  }, [key])

  return [value, setValue, remove] as const
}
