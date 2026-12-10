import { ArrowRight, IdCard, KeyRound, Mail, UserRoundCheck } from 'lucide-react'
import { Link } from 'react-router'
import type { StudentDetail } from '@/features/academic/api'
import { StudentStatusBadge } from '@/features/academic/components'
import { studyProgramLabel } from '@/features/academic/labels'
import { MyStudentGate } from '@/features/student/MyStudentGate'
import { PageHeader } from '@/shared/components/page-header'
import { SectionCard } from '@/shared/components/section-card'
import { Button } from '@/shared/ui/button'
import { Card } from '@/shared/ui/card'

/** Beranda mahasiswa: ringkasan identitas akademik, dosen wali, dan pintasan. */
export function StudentHomePage() {
  return (
    <div className="space-y-5 md:space-y-6">
      <MyStudentGate>{(s) => <HomeContent student={s} />}</MyStudentGate>
    </div>
  )
}

function HomeContent({ student: s }: { student: StudentDetail }) {
  const firstName = s.fullName.split(/\s+/)[0] ?? s.fullName
  const stats = [
    { label: 'NIM', value: <span className="font-mono">{s.nim}</span> },
    { label: 'Program studi', value: studyProgramLabel(s.studyProgram) },
    { label: 'Angkatan', value: s.entryYear },
    { label: 'Status', value: <StudentStatusBadge status={s.status} /> },
  ]

  return (
    <>
      <PageHeader title={`Halo, ${firstName}`} description={s.faculty.name} />

      <dl className="grid gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">
        {stats.map((item) => (
          // dl > div > dt/dd: Card langsung membungkus pasangan label–nilai.
          <Card key={item.label} className="gap-1 px-4 py-4">
            <dt className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              {item.label}
            </dt>
            <dd className="text-base font-semibold">{item.value}</dd>
          </Card>
        ))}
      </dl>

      <div className="grid gap-4 @5xl/main:grid-cols-2 @5xl/main:gap-6">
        <SectionCard title="Dosen wali" description="Dosen yang membimbing perencanaan studi Anda.">
          {s.advisor ? (
            <div className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted">
                <UserRoundCheck className="size-5" aria-hidden />
              </span>
              <div className="grid min-w-0 gap-1 text-sm">
                <span className="font-medium">{s.advisor.fullName}</span>
                {s.advisor.nidn && (
                  <span className="text-muted-foreground">NIDN {s.advisor.nidn}</span>
                )}
                {s.advisor.email && (
                  <a
                    href={`mailto:${s.advisor.email}`}
                    className="inline-flex items-center gap-1.5 text-brand underline-offset-4 hover:underline"
                  >
                    <Mail className="size-4" aria-hidden />
                    {s.advisor.email}
                  </a>
                )}
              </div>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              Dosen wali belum ditentukan. Hubungi bagian akademik program studi Anda.
            </p>
          )}
        </SectionCard>

        <SectionCard title="Pintasan">
          <div className="grid gap-2">
            <Button asChild variant="outline" className="justify-between">
              <Link to="/biodata">
                <span className="inline-flex items-center gap-2">
                  <IdCard />
                  Lihat biodata
                </span>
                <ArrowRight />
              </Link>
            </Button>
            <Button asChild variant="outline" className="justify-between">
              <Link to="/akun">
                <span className="inline-flex items-center gap-2">
                  <KeyRound />
                  Ganti kata sandi & perangkat masuk
                </span>
                <ArrowRight />
              </Link>
            </Button>
          </div>
        </SectionCard>
      </div>
    </>
  )
}
