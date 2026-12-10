import { ArrowLeft, ExternalLink, Info, Send } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { useAuth } from '@/app/auth/useAuth'
import {
  useResendActivation,
  useStudent,
  useUpdateStudent,
  type StudentDetail,
} from '@/features/academic/api'
import { notifyActivationEmail } from '@/features/academic/activation'
import { StudentStatusBadge, TemporaryPasswordDialog } from '@/features/academic/components'
import { studyProgramLabel } from '@/features/academic/labels'
import { studentBody, studentSchema, studentValues } from '@/features/academic/schema'
import { StudentFields } from '@/features/academic/StudentFields'
import { UserStatusBadges } from '@/features/users/components'
import { ApiError } from '@/shared/api/client'
import { ActionButton } from '@/shared/components/action-button'
import { DescriptionList } from '@/shared/components/description-list'
import { ErrorState } from '@/shared/components/error-state'
import { LoadingButton } from '@/shared/components/loading-button'
import { PageHeader } from '@/shared/components/page-header'
import { SectionCard } from '@/shared/components/section-card'
import { formatDateTime, formatRelative } from '@/shared/lib/format'
import { applyServerErrors, useZodForm } from '@/shared/lib/form'
import { notify } from '@/shared/lib/notify'
import { Alert, AlertDescription } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { FieldGroup } from '@/shared/ui/field'
import { Skeleton } from '@/shared/ui/skeleton'

export function StudentDetailPage() {
  const { id = '' } = useParams()
  const student = useStudent(id)

  return (
    <div className="space-y-5 md:space-y-6">
      <Button asChild variant="ghost" size="sm" className="-ml-2">
        <Link to="/mahasiswa">
          <ArrowLeft />
          Daftar mahasiswa
        </Link>
      </Button>
      {student.isPending ? (
        <div className="space-y-4">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-96 w-full rounded-xl" />
        </div>
      ) : student.error ? (
        <ErrorState
          error={student.error}
          title={
            student.error instanceof ApiError && student.error.status === 404
              ? 'Mahasiswa tidak ditemukan'
              : undefined
          }
          onRetry={() => void student.refetch()}
        />
      ) : (
        <StudentDetailContent student={student.data} />
      )}
    </div>
  )
}

function StudentDetailContent({ student }: { student: StudentDetail }) {
  const { hasPermission } = useAuth()
  const canWrite = hasPermission('student:write')

  return (
    <>
      <PageHeader
        title={student.fullName}
        description={`${student.nim} · ${studyProgramLabel(student.studyProgram)} · Angkatan ${student.entryYear}`}
        actions={<StudentStatusBadge status={student.status} />}
      />

      {!canWrite && (
        <Alert>
          <Info className="size-4" />
          <AlertDescription>Anda hanya memiliki izin melihat data mahasiswa.</AlertDescription>
        </Alert>
      )}

      <div className="grid gap-4 @5xl/main:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] @5xl/main:gap-6">
        <StudentFormCard key={student.version} student={student} editable={canWrite} />
        <AccountCard student={student} canWrite={canWrite} />
      </div>
    </>
  )
}

function StudentFormCard({ student, editable }: { student: StudentDetail; editable: boolean }) {
  const update = useUpdateStudent()
  const form = useZodForm(studentSchema, { defaultValues: studentValues(student) })

  const onSubmit = form.handleSubmit(async (v) => {
    try {
      await update.mutateAsync({
        id: student.id,
        body: { ...studentBody(v), status: v.status, version: student.version },
      })
      notify.success('Data mahasiswa disimpan')
    } catch (err) {
      if (!applyServerErrors(form, err)) notify.error(err)
    }
  })

  return (
    <SectionCard
      title="Data mahasiswa"
      description={`${student.faculty.name}. NIM tidak dapat diubah karena juga menjadi username login.`}
    >
      <form noValidate onSubmit={onSubmit}>
        <FieldGroup>
          <StudentFields
            form={form}
            mode="edit"
            currentAdvisor={student.advisor}
            disabled={!editable}
          />
          {editable && (
            <div>
              <LoadingButton
                type="submit"
                loading={update.isPending}
                loadingText="Menyimpan…"
                disabled={!form.formState.isDirty}
              >
                Simpan perubahan
              </LoadingButton>
            </div>
          )}
        </FieldGroup>
      </form>
    </SectionCard>
  )
}

function AccountCard({ student, canWrite }: { student: StudentDetail; canWrite: boolean }) {
  const { hasPermission } = useAuth()
  const resend = useResendActivation()
  const [tempPassword, setTempPassword] = useState<string | null>(null)
  const account = student.account

  return (
    <SectionCard
      title="Akun login"
      description="Dibuat otomatis bersama data mahasiswa, dengan peran Mahasiswa."
    >
      <div className="space-y-4">
        <DescriptionList
          labelWidth="8rem"
          items={[
            { label: 'Username', value: <span className="font-mono">{student.nim}</span> },
            {
              label: 'Status',
              value: account ? <UserStatusBadges user={{ ...account, lockedUntil: null }} /> : '—',
            },
            {
              label: 'Login terakhir',
              value: account?.lastLoginAt ? (
                <span title={formatDateTime(account.lastLoginAt)}>
                  {formatRelative(account.lastLoginAt)}
                </span>
              ) : (
                <span className="text-muted-foreground">Belum pernah</span>
              ),
            },
            {
              label: 'Email',
              value: student.email ?? <span className="text-muted-foreground">—</span>,
            },
          ]}
        />

        <div className="flex flex-wrap gap-2">
          {canWrite && (
            <ActionButton
              variant="outline"
              notifyError
              confirm={{
                title: 'Kirim ulang aktivasi akun?',
                description: student.email
                  ? `Tautan aktivasi baru dikirim ke ${student.email}. Bila pengiriman email sedang tidak aktif, kata sandi sementara dibuat sebagai gantinya.`
                  : 'Mahasiswa belum memiliki email, jadi kata sandi sementara baru akan dibuat. Kata sandi lama tidak berlaku lagi dan semua sesinya diakhiri.',
                confirmText: student.email ? 'Kirim' : 'Buat kata sandi',
              }}
              onAction={async () => {
                const activation = await resend.mutateAsync(student.id)
                if (activation.method === 'EMAIL') {
                  notifyActivationEmail(activation, 'Tautan aktivasi dikirim')
                } else if (activation.temporaryPassword) {
                  setTempPassword(activation.temporaryPassword)
                }
              }}
            >
              <Send />
              {student.email ? 'Kirim ulang aktivasi' : 'Buat kata sandi sementara'}
            </ActionButton>
          )}
          {hasPermission('user:read') && (
            <Button asChild variant="ghost">
              <Link to={`/pengguna/${student.userId}`}>
                <ExternalLink />
                Kelola akun
              </Link>
            </Button>
          )}
        </div>
      </div>

      {tempPassword && (
        <TemporaryPasswordDialog
          open
          onOpenChange={(o) => !o && setTempPassword(null)}
          username={student.nim}
          password={tempPassword}
        />
      )}
    </SectionCard>
  )
}
