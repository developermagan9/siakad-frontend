import { Check, Copy, KeyRound } from 'lucide-react'
import type { ReactNode } from 'react'
import type { StudentStatus } from '@/features/academic/api'
import { STUDENT_STATUS_LABEL } from '@/features/academic/labels'
import { useCopyToClipboard } from '@/shared/hooks/use-copy-to-clipboard'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/alert'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/ui/dialog'

const STUDENT_STATUS_DOT: Record<StudentStatus, string> = {
  ACTIVE: 'bg-status-good',
  LEAVE: 'bg-status-warning',
  GRADUATED: 'bg-brand',
  DROPPED_OUT: 'bg-status-critical',
  INACTIVE: 'bg-status-neutral',
}

/** Status akademik mahasiswa (selalu dengan teks, bukan warna saja). */
export function StudentStatusBadge({ status }: { status: StudentStatus }) {
  return (
    <Badge variant="outline">
      <span className={`size-1.5 rounded-full ${STUDENT_STATUS_DOT[status]}`} aria-hidden />
      {STUDENT_STATUS_LABEL[status]}
    </Badge>
  )
}

export function LecturerStatusBadge({ status }: { status: 'ACTIVE' | 'INACTIVE' }) {
  return status === 'ACTIVE' ? (
    <Badge variant="outline" className="border-status-good/40 text-status-good">
      <span className="size-1.5 rounded-full bg-status-good" aria-hidden />
      Aktif
    </Badge>
  ) : (
    <Badge variant="secondary">
      <span className="size-1.5 rounded-full bg-status-neutral" aria-hidden />
      Nonaktif
    </Badge>
  )
}

/**
 * Menampilkan kata sandi sementara SEKALI setelah akun mahasiswa dibuat / aktivasi diulang tanpa
 * email. Kata sandi tidak disimpan di mana pun di frontend dan hilang saat dialog ditutup.
 */
export function TemporaryPasswordDialog({
  open,
  onOpenChange,
  username,
  password,
  footer,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  username: string
  password: string
  footer?: ReactNode
}) {
  const { copy, copied } = useCopyToClipboard()
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Kata sandi sementara</DialogTitle>
          <DialogDescription>
            Aktivasi lewat email tidak tersedia untuk akun ini, jadi dibuatkan kata sandi sementara.
            Sampaikan kepada pemilik akun lewat jalur yang aman; ia wajib menggantinya saat login.
          </DialogDescription>
        </DialogHeader>
        <Alert>
          <KeyRound className="size-4" />
          <AlertTitle>Hanya ditampilkan sekali</AlertTitle>
          <AlertDescription>
            <dl className="mt-1 grid grid-cols-[6rem_1fr] gap-y-1 text-sm">
              <dt className="text-muted-foreground">Username</dt>
              <dd className="font-mono font-medium text-foreground">{username}</dd>
              <dt className="text-muted-foreground">Kata sandi</dt>
              <dd className="font-mono font-medium text-foreground" data-testid="temp-password">
                {password}
              </dd>
            </dl>
          </AlertDescription>
        </Alert>
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => void copy(`Username: ${username}\nKata sandi: ${password}`)}
          >
            {copied ? <Check /> : <Copy />}
            {copied ? 'Tersalin' : 'Salin'}
          </Button>
          {footer ?? (
            <DialogClose asChild>
              <Button type="button">Selesai</Button>
            </DialogClose>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
