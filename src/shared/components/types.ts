import type { ReactNode } from 'react'

/** Satu pilihan untuk SelectInput/SelectField dan CheckboxGroup. */
export type Option = {
  value: string
  label: ReactNode
  /** Teks kecil di bawah label (CheckboxGroup). */
  description?: ReactNode
  disabled?: boolean
  /** Alasan pilihan dinonaktifkan, tampil di bawah label. */
  disabledReason?: ReactNode
  /** Nama kelompok; pilihan dengan kelompok yang sama dirender dalam satu fieldset. */
  group?: string
}
