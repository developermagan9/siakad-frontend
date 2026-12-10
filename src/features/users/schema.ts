import { z } from 'zod'

export const USERNAME_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]{2,99}$/
export const USERNAME_HINT = '3–100 karakter: huruf, angka, titik, garis bawah, atau tanda hubung.'

/** Email opsional: kosong atau format email. */
export const optionalEmail = z
  .string()
  .trim()
  .max(254, 'Maksimal 254 karakter')
  .refine((v) => v === '' || z.email().safeParse(v).success, 'Format email tidak valid')
