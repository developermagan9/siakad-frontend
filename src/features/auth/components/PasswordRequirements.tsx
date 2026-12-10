import { Check, X } from 'lucide-react'
import { passwordRules } from '@/features/auth/passwordPolicy'
import { cn } from '@/shared/lib/utils'

/**
 * Checklist syarat kata sandi yang ikut berubah saat pengguna mengetik. Memakai <span> (bukan
 * <ul>) karena biasanya dirender di dalam FieldDescription yang berupa <p>.
 */
export function PasswordRequirements({
  password,
  username,
}: {
  password: string
  username?: string
}) {
  return (
    <span role="list" aria-label="Syarat kata sandi" className="grid gap-1 text-xs sm:grid-cols-2">
      {passwordRules(password, username).map((rule) => (
        <span
          key={rule.id}
          role="listitem"
          className={cn(
            'flex items-center gap-1.5',
            rule.ok ? 'text-status-good' : 'text-muted-foreground',
          )}
        >
          {rule.ok ? (
            <Check className="size-3.5" aria-hidden />
          ) : (
            <X className="size-3.5" aria-hidden />
          )}
          <span>
            {rule.label}
            <span className="sr-only">{rule.ok ? ' (terpenuhi)' : ' (belum terpenuhi)'}</span>
          </span>
        </span>
      ))}
    </span>
  )
}
