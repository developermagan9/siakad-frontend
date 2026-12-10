import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { FilterBar } from '@/shared/components/filter-bar'
import { SelectField } from '@/shared/components/select-field'
import { TextField } from '@/shared/components/text-field'
import { useListFilterForm } from '@/shared/hooks/use-list-filter-form'
import { useListParams } from '@/shared/hooks/use-list-params'

function Search() {
  const { search } = useLocation()
  return <output data-testid="url">{search}</output>
}

function UsersFilter({ onUnchanged }: { onUnchanged?: () => void }) {
  const list = useListParams({ filters: ['status'] as const })
  const filters = useListFilterForm(list, { q: '', status: '' }, { onUnchanged })
  return (
    <>
      <FilterBar onSubmit={filters.apply} onReset={filters.reset} canReset={filters.canReset}>
        <TextField control={filters.control} name="q" label="Kata kunci" />
        <SelectField
          control={filters.control}
          name="status"
          label="Status"
          allLabel="Semua status"
          options={[
            { value: 'ACTIVE', label: 'Aktif' },
            { value: 'DISABLED', label: 'Nonaktif' },
          ]}
        />
      </FilterBar>
      <Search />
    </>
  )
}

function renderAt(path: string, onUnchanged?: () => void) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <UsersFilter onUnchanged={onUnchanged} />
    </MemoryRouter>,
  )
}

const url = () => screen.getByTestId('url').textContent

describe('FilterBar + useListFilterForm', () => {
  afterEach(() => cleanup())

  it('does not apply filters while typing; applies on Cari', async () => {
    renderAt('/pengguna?page=3')
    fireEvent.change(screen.getByLabelText('Kata kunci'), { target: { value: '  ani ' } })
    expect(url()).toBe('?page=3')

    fireEvent.click(screen.getByRole('button', { name: 'Cari' }))
    // Diterapkan, dirapikan, dan kembali ke halaman pertama.
    await waitFor(() => expect(url()).toBe('?q=ani'))
  })

  it('submits with Enter', async () => {
    renderAt('/pengguna')
    const input = screen.getByLabelText('Kata kunci')
    fireEvent.change(input, { target: { value: 'budi' } })
    fireEvent.submit(input.closest('form')!)
    await waitFor(() => expect(url()).toBe('?q=budi'))
  })

  it('prefills from the URL and resets everything', async () => {
    renderAt('/pengguna?q=ani&status=ACTIVE&page=2')
    expect(screen.getByLabelText('Kata kunci')).toHaveValue('ani')
    expect(screen.getByRole('combobox')).toHaveTextContent('Aktif')

    fireEvent.click(screen.getByRole('button', { name: 'Reset' }))
    await waitFor(() => expect(url()).toBe(''))
    expect(screen.getByLabelText('Kata kunci')).toHaveValue('')
    expect(screen.getByRole('combobox')).toHaveTextContent('Semua status')
  })

  it('reloads instead of changing the URL when nothing changed', async () => {
    const onUnchanged = vi.fn()
    renderAt('/pengguna?q=ani', onUnchanged)
    fireEvent.click(screen.getByRole('button', { name: 'Cari' }))
    await waitFor(() => expect(onUnchanged).toHaveBeenCalledOnce())
    expect(url()).toBe('?q=ani')
  })

  it('disables Reset when there is nothing to reset', () => {
    renderAt('/pengguna')
    expect(screen.getByRole('button', { name: 'Reset' })).toBeDisabled()
  })
})
