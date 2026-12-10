import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { z } from 'zod'
import { TextField } from '@/shared/components/text-field'
import { useZodForm } from '@/shared/lib/form'

const schema = z.object({ code: z.string().min(2, 'Minimal 2 karakter') })

function Harness({ onSubmit }: { onSubmit: (v: { code: string }) => void }) {
  const form = useZodForm(schema, { defaultValues: { code: '' } })
  return (
    <form onSubmit={form.handleSubmit(onSubmit)}>
      <TextField
        control={form.control}
        name="code"
        label="Kode"
        description="Huruf kapital"
        transform={(v) => v.toUpperCase()}
      />
      <button type="submit">Simpan</button>
    </form>
  )
}

describe('TextField', () => {
  afterEach(() => cleanup())

  it('links label, applies transform, and shows validation errors', async () => {
    let submitted: { code: string } | undefined
    render(<Harness onSubmit={(v) => (submitted = v)} />)
    const input = screen.getByLabelText('Kode')
    expect(screen.getByText('Huruf kapital')).toBeInTheDocument()

    fireEvent.change(input, { target: { value: 'a' } })
    fireEvent.click(screen.getByRole('button', { name: 'Simpan' }))
    expect(await screen.findByText('Minimal 2 karakter')).toBeInTheDocument()
    expect(input).toHaveAttribute('aria-invalid', 'true')

    fireEvent.change(input, { target: { value: 'ti' } })
    expect(input).toHaveValue('TI')
    fireEvent.click(screen.getByRole('button', { name: 'Simpan' }))
    await waitFor(() => expect(submitted).toEqual({ code: 'TI' }))
  })
})
