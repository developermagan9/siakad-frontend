import { useCallback, useMemo, useState } from 'react'

/**
 * State boolean dengan setter yang stabil (aman dipakai di dependency array / prop).
 *
 *   const dialog = useBoolean()
 *   <Dialog open={dialog.value} onOpenChange={dialog.setValue}>
 *   <Button onClick={dialog.setTrue}>Buka</Button>
 */
export function useBoolean(initial = false) {
  const [value, setValue] = useState(initial)
  const setTrue = useCallback(() => setValue(true), [])
  const setFalse = useCallback(() => setValue(false), [])
  const toggle = useCallback(() => setValue((v) => !v), [])
  return useMemo(
    () => ({ value, setValue, setTrue, setFalse, toggle }),
    [value, setTrue, setFalse, toggle],
  )
}
