import type { StudentActivation } from '@/features/academic/api'
import { notify } from '@/shared/lib/notify'

/** Pesan sukses untuk aktivasi lewat email; kata sandi sementara ditampilkan lewat dialog. */
export function notifyActivationEmail(activation: StudentActivation, subject: string) {
  notify.success(subject, {
    description: `Tautan aktivasi dikirim ke ${activation.email}. Pemilik akun membuat kata sandinya sendiri lewat tautan tersebut.`,
    duration: 8000,
  })
}
