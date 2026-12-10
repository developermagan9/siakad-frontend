import { Laptop, Smartphone } from 'lucide-react'
import type { components } from '@/shared/api/schema'
import { ActionButton } from '@/shared/components/action-button'
import { describeUserAgent, formatDateTime, formatRelative } from '@/shared/lib/format'
import { Badge } from '@/shared/ui/badge'

export type SessionInfo = components['schemas']['SessionInfo']

/** Daftar sesi aktif (dipakai di Akun & Keamanan dan di detail pengguna). */
export function SessionList({
  sessions,
  onRevoke,
}: {
  sessions: SessionInfo[]
  /** Bila diisi, tiap sesi selain sesi ini punya tombol "Akhiri". */
  onRevoke?: (session: SessionInfo) => Promise<unknown>
}) {
  if (sessions.length === 0) {
    return <p className="text-sm text-muted-foreground">Tidak ada sesi aktif.</p>
  }
  return (
    <ul className="divide-y">
      {sessions.map((s) => {
        const device = describeUserAgent(s.userAgent)
        const Icon = /Android|iOS/.test(device) ? Smartphone : Laptop
        return (
          <li key={s.id} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
            <Icon className="mt-0.5 size-5 shrink-0 text-muted-foreground" aria-hidden />
            <div className="min-w-0 flex-1 space-y-0.5">
              <p className="flex flex-wrap items-center gap-2 text-sm font-medium">
                {device}
                {s.current && <Badge variant="secondary">Sesi ini</Badge>}
              </p>
              <p className="text-xs text-muted-foreground">
                {s.ipAddress ?? 'IP tidak diketahui'} · aktif {formatRelative(s.lastSeenAt)}
              </p>
              <p className="text-xs text-muted-foreground">Masuk {formatDateTime(s.createdAt)}</p>
            </div>
            {onRevoke && !s.current && (
              <ActionButton
                variant="outline"
                size="sm"
                confirm={{
                  title: 'Akhiri sesi ini?',
                  description: `${device} (${s.ipAddress ?? 'IP tidak diketahui'}) akan langsung keluar.`,
                  confirmText: 'Akhiri sesi',
                  destructive: true,
                }}
                successMessage="Sesi diakhiri"
                onAction={() => onRevoke(s)}
              >
                Akhiri
              </ActionButton>
            )}
          </li>
        )
      })}
    </ul>
  )
}
