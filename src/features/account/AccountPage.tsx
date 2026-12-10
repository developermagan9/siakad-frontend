import { useQueryClient } from '@tanstack/react-query'
import { useAuth } from '@/app/auth/useAuth'
import {
  invalidateMySessions,
  useMySessions,
  useRevokeMyOtherSessions,
  useRevokeMySession,
} from '@/features/account/api'
import { SessionList } from '@/features/account/SessionList'
import { ChangePasswordForm } from '@/features/auth/components/ChangePasswordForm'
import { ActionButton } from '@/shared/components/action-button'
import { ErrorState } from '@/shared/components/error-state'
import { DescriptionList } from '@/shared/components/description-list'
import { PageHeader } from '@/shared/components/page-header'
import { SectionCard } from '@/shared/components/section-card'
import { notify } from '@/shared/lib/notify'
import { Badge } from '@/shared/ui/badge'
import { Skeleton } from '@/shared/ui/skeleton'

export function AccountPage() {
  const { user } = useAuth()
  const qc = useQueryClient()
  const sessions = useMySessions()
  const revoke = useRevokeMySession()
  const revokeOthers = useRevokeMyOtherSessions()
  if (!user) return null
  const otherCount = (sessions.data ?? []).filter((s) => !s.current).length

  return (
    <div className="space-y-5 md:space-y-6">
      <PageHeader
        title="Akun & Keamanan"
        description="Profil, kata sandi, dan perangkat yang sedang masuk."
      />

      <div className="grid gap-4 @5xl/main:grid-cols-2 @5xl/main:gap-6">
        <div className="space-y-4 @5xl/main:space-y-6">
          <SectionCard
            title="Profil"
            description="Perubahan nama atau email dilakukan oleh administrator."
          >
            <DescriptionList
              labelWidth="9rem"
              items={[
                { label: 'Nama lengkap', value: user.fullName },
                { label: 'Username', value: user.username },
                { label: 'Email', value: user.email ?? '—' },
                {
                  label: 'Peran',
                  value:
                    user.roles.length === 0 ? (
                      <span className="font-normal text-muted-foreground">Belum ada peran</span>
                    ) : (
                      <span className="flex flex-wrap gap-1.5">
                        {user.roles.map((r) => (
                          <Badge key={r.id} variant="outline">
                            {r.name}
                          </Badge>
                        ))}
                      </span>
                    ),
                },
              ]}
            />
          </SectionCard>

          <SectionCard
            title="Ganti kata sandi"
            description="Setelah diganti, Anda tetap masuk di perangkat ini; perangkat lain akan keluar otomatis."
          >
            <ChangePasswordForm
              username={user.username}
              onSuccess={async () => {
                notify.success('Kata sandi berhasil diganti')
                await invalidateMySessions(qc)
              }}
            />
          </SectionCard>
        </div>

        <SectionCard
          className="self-start"
          title="Sesi aktif"
          description="Perangkat yang sedang masuk ke akun Anda. Akhiri sesi yang tidak Anda kenali, lalu ganti kata sandi."
          action={
            otherCount > 0 && (
              <ActionButton
                variant="outline"
                size="sm"
                confirm={{
                  title: 'Keluar dari semua perangkat lain?',
                  description: `${otherCount} sesi lain akan langsung diakhiri. Sesi ini tetap masuk.`,
                  confirmText: 'Keluar dari perangkat lain',
                  destructive: true,
                }}
                onAction={async () => {
                  const res = await revokeOthers.mutateAsync()
                  notify.success(`${res.revoked} sesi diakhiri`)
                }}
              >
                Keluar dari perangkat lain
              </ActionButton>
            )
          }
        >
          {sessions.isPending ? (
            <div className="space-y-3">
              {Array.from({ length: 2 }, (_, i) => (
                <Skeleton key={i} className="h-14 w-full" />
              ))}
            </div>
          ) : sessions.error ? (
            <ErrorState error={sessions.error} onRetry={() => void sessions.refetch()} />
          ) : (
            <SessionList sessions={sessions.data} onRevoke={(s) => revoke.mutateAsync(s.id)} />
          )}
        </SectionCard>
      </div>
    </div>
  )
}
