import { Search, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useDebouncedCallback } from '@/shared/hooks/use-debounce'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/shared/ui/input-group'

/**
 * Kotak pencarian dengan debounce. `value` = nilai dari luar (mis. `q` di URL); `onSearch`
 * dipanggil setelah pengguna berhenti mengetik (atau langsung saat Enter / tombol hapus).
 *
 *   <SearchInput value={list.q} onSearch={list.setQuery} placeholder="Cari nama atau NIM…" />
 */
export function SearchInput({
  value,
  onSearch,
  placeholder = 'Cari…',
  delay = 400,
  className,
}: {
  value: string
  onSearch: (value: string) => void
  placeholder?: string
  delay?: number
  className?: string
}) {
  const [text, setText] = useState(value)
  const debounced = useDebouncedCallback(onSearch, delay)

  // Sinkron bila nilai dari luar berubah (mis. tombol Back atau reset filter).
  const [lastExternal, setLastExternal] = useState(value)
  if (value !== lastExternal) {
    setLastExternal(value)
    setText(value)
  }
  useEffect(() => () => debounced.cancel(), [debounced])

  return (
    <InputGroup className={className}>
      <InputGroupAddon>
        <Search />
      </InputGroupAddon>
      <InputGroupInput
        type="search"
        value={text}
        placeholder={placeholder}
        aria-label={placeholder}
        onChange={(e) => {
          setText(e.target.value)
          debounced(e.target.value)
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') debounced.flush()
        }}
      />
      {text && (
        <InputGroupAddon align="inline-end">
          <InputGroupButton
            size="icon-xs"
            aria-label="Hapus pencarian"
            onClick={() => {
              setText('')
              debounced.cancel()
              onSearch('')
            }}
          >
            <X />
          </InputGroupButton>
        </InputGroupAddon>
      )}
    </InputGroup>
  )
}
