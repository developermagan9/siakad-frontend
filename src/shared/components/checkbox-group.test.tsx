import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import { CheckboxGroup } from '@/shared/components/checkbox-group'
import type { Option } from '@/shared/components/types'

const options: Option[] = [
  { value: 'user:read', label: 'Lihat pengguna', group: 'Pengguna' },
  { value: 'user:write', label: 'Ubah pengguna', group: 'Pengguna' },
  {
    value: 'role:write',
    label: 'Ubah peran',
    group: 'Peran',
    disabled: true,
    disabledReason: 'Anda tidak memiliki izin ini.',
  },
]

function Harness() {
  const [value, setValue] = useState<string[]>(['user:read'])
  return (
    <>
      <CheckboxGroup value={value} onChange={setValue} options={options} />
      <output data-testid="value">{value.join(',')}</output>
    </>
  )
}

describe('CheckboxGroup', () => {
  afterEach(() => cleanup())

  it('groups options and toggles values', () => {
    render(<Harness />)
    expect(screen.getByRole('group', { name: 'Pengguna' })).toBeInTheDocument()
    expect(screen.getByRole('group', { name: 'Peran' })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('checkbox', { name: /Ubah pengguna/ }))
    expect(screen.getByTestId('value')).toHaveTextContent('user:read,user:write')
    fireEvent.click(screen.getByRole('checkbox', { name: /Lihat pengguna/ }))
    expect(screen.getByTestId('value')).toHaveTextContent('user:write')
  })

  it('shows why an option is disabled', () => {
    render(<Harness />)
    expect(screen.getByRole('checkbox', { name: /Ubah peran/ })).toBeDisabled()
    expect(screen.getByText('Anda tidak memiliki izin ini.')).toBeInTheDocument()
  })
})
