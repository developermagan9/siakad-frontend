import { Check, Copy, Lock, RefreshCw } from 'lucide-react'
import { generateTemporaryPassword, type UserSummary } from '@/features/users/api'
import { useCopyToClipboard } from '@/shared/hooks/use-copy-to-clipboard'
import { formatDateTime } from '@/shared/lib/format'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'

/** Status akun: Aktif/Nonaktif, Terkunci, dan wajib ganti kata sandi. Selalu dengan teks, bukan warna saja. */
export function UserStatusBadges({
  user,
}: {
  user: Pick<UserSummary, 'status' | 'locked' | 'lockedUntil' | 'mustChangePassword'>
}) {
  return (
    <span className="flex flex-wrap gap-1.5">
      {user.status === 'ACTIVE' ? (
        <Badge variant="outline" className="border-status-good/40 text-status-good">
          <span className="size-1.5 rounded-full bg-status-good" aria-hidden />
          Aktif
        </Badge>
      ) : (
        <Badge variant="secondary">
          <span className="size-1.5 rounded-full bg-status-neutral" aria-hidden />
          Nonaktif
        </Badge>
      )}
      {user.locked && (
        <Badge variant="destructive" title={`Terkunci sampai ${formatDateTime(user.lockedUntil)}`}>
          <Lock />
          Terkunci
        </Badge>
      )}
      {user.mustChangePassword && <Badge variant="outline">Kata sandi sementara</Badge>}
    </span>
  )
}

export function RoleBadges({ roles }: { roles: UserSummary['roles'] }) {
  if (roles.length === 0) return <span className="text-sm text-muted-foreground">—</span>
  return (
    <span className="flex flex-wrap gap-1">
      {roles.map((r) => (
        <Badge key={r.id} variant={r.code === 'SUPER_ADMIN' ? 'default' : 'outline'}>
          {r.name}
        </Badge>
      ))}
    </span>
  )
}

/** Input kata sandi sementara + tombol buat acak & salin. */
export function TemporaryPasswordInput({
  value,
  onChange,
  onBlur,
  id,
  invalid,
}: {
  value: string
  onChange: (value: string) => void
  onBlur?: () => void
  id?: string
  invalid?: boolean
}) {
  const { copy, copied } = useCopyToClipboard()
  return (
    <div className="flex gap-2">
      <Input
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        aria-invalid={invalid}
        autoComplete="new-password"
        spellCheck={false}
        className="font-mono"
      />
      <Button
        type="button"
        variant="outline"
        size="icon"
        aria-label="Buat kata sandi acak"
        title="Buat kata sandi acak"
        onClick={() => onChange(generateTemporaryPassword())}
      >
        <RefreshCw />
      </Button>
      <Button
        type="button"
        variant="outline"
        size="icon"
        aria-label="Salin kata sandi"
        title="Salin"
        disabled={!value}
        onClick={() => void copy(value)}
      >
        {copied ? <Check /> : <Copy />}
      </Button>
    </div>
  )
}
