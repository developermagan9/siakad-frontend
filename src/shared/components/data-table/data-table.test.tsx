import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { DataTable } from '@/shared/components/data-table/data-table'
import type { DataTableColumn } from '@/shared/components/data-table/types'

type Row = { id: string; name: string }
const columns: DataTableColumn<Row>[] = [
  { id: 'name', header: 'Nama', sortable: true, cell: (r) => r.name },
]

describe('DataTable', () => {
  it('render baris, sort lewat header, dan navigasi halaman', () => {
    const onSortChange = vi.fn()
    const onPageChange = vi.fn()
    render(
      <DataTable
        caption="Uji"
        columns={columns}
        rows={[{ id: '1', name: 'Teknik' }]}
        getRowId={(r) => r.id}
        totalItems={45}
        page={0}
        size={20}
        sort="name,asc"
        onSortChange={onSortChange}
        onPageChange={onPageChange}
      />,
    )
    expect(screen.getByText('Teknik')).toBeInTheDocument()
    expect(screen.getByRole('columnheader')).toHaveAttribute('aria-sort', 'ascending')
    fireEvent.click(screen.getByRole('button', { name: /Nama/ }))
    expect(onSortChange).toHaveBeenCalledWith('name,desc')
    expect(screen.getByText('Menampilkan 1–20 dari 45')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Halaman berikutnya' }))
    expect(onPageChange).toHaveBeenCalledWith(1)
    expect(screen.getByRole('button', { name: 'Halaman sebelumnya' })).toBeDisabled()
  })

  it('menampilkan state kosong dan error', () => {
    const { rerender } = render(
      <DataTable caption="Uji" columns={columns} rows={[]} getRowId={(r) => r.id} />,
    )
    expect(screen.getByText('Tidak ada data')).toBeInTheDocument()
    const onRetry = vi.fn()
    rerender(
      <DataTable
        caption="Uji"
        columns={columns}
        rows={undefined}
        getRowId={(r) => r.id}
        error={new TypeError('Failed to fetch')}
        onRetry={onRetry}
      />,
    )
    expect(screen.getByText(/Tidak dapat terhubung ke server/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Coba lagi/ }))
    expect(onRetry).toHaveBeenCalled()
  })
})
