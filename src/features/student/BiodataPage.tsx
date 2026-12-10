import { Info } from 'lucide-react'
import type { StudentDetail } from '@/features/academic/api'
import { StudentStatusBadge } from '@/features/academic/components'
import { formatDate, GENDER_LABEL, studyProgramLabel } from '@/features/academic/labels'
import { MyStudentGate } from '@/features/student/MyStudentGate'
import { DescriptionList } from '@/shared/components/description-list'
import { PageHeader } from '@/shared/components/page-header'
import { SectionCard } from '@/shared/components/section-card'
import { Alert, AlertDescription } from '@/shared/ui/alert'

const empty = <span className="text-muted-foreground">Belum diisi</span>

/** Biodata mahasiswa yang sedang login (hanya baca; perubahan lewat bagian akademik). */
export function BiodataPage() {
  return (
    <div className="space-y-5 md:space-y-6">
      <PageHeader title="Biodata" description="Data induk Anda yang tercatat di SIAKAD." />
      <MyStudentGate>{(s) => <BiodataContent student={s} />}</MyStudentGate>
    </div>
  )
}

function BiodataContent({ student: s }: { student: StudentDetail }) {
  return (
    <>
      <Alert>
        <Info className="size-4" />
        <AlertDescription>
          Ada data yang salah atau belum lengkap? Hubungi bagian akademik untuk memperbaikinya.
        </AlertDescription>
      </Alert>

      <div className="grid gap-4 @5xl/main:grid-cols-2 @5xl/main:gap-6">
        <SectionCard title="Data akademik">
          <DescriptionList
            items={[
              { label: 'NIM', value: <span className="font-mono">{s.nim}</span> },
              { label: 'Nama lengkap', value: s.fullName },
              { label: 'Program studi', value: studyProgramLabel(s.studyProgram) },
              { label: 'Fakultas', value: s.faculty.name },
              { label: 'Angkatan', value: s.entryYear },
              { label: 'Status', value: <StudentStatusBadge status={s.status} /> },
              {
                label: 'Dosen wali',
                value: s.advisor ? (
                  <span className="grid gap-0.5">
                    {s.advisor.fullName}
                    {s.advisor.email && (
                      <a
                        href={`mailto:${s.advisor.email}`}
                        className="text-xs font-normal text-brand underline-offset-4 hover:underline"
                      >
                        {s.advisor.email}
                      </a>
                    )}
                  </span>
                ) : (
                  empty
                ),
              },
            ]}
          />
        </SectionCard>

        <SectionCard title="Data pribadi">
          <DescriptionList
            items={[
              { label: 'Jenis kelamin', value: s.gender ? GENDER_LABEL[s.gender] : empty },
              { label: 'Tempat lahir', value: s.birthPlace ?? empty },
              { label: 'Tanggal lahir', value: s.birthDate ? formatDate(s.birthDate) : empty },
              { label: 'Email', value: s.email ?? empty },
              { label: 'Nomor HP', value: s.phone ?? empty },
              {
                label: 'Alamat',
                value: s.address ? <span className="whitespace-pre-line">{s.address}</span> : empty,
              },
            ]}
          />
        </SectionCard>
      </div>
    </>
  )
}
