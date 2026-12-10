import { Building2, Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { useAuth } from '@/app/auth/useAuth'
import {
  useDeleteFaculty,
  useDeleteStudyProgram,
  useFaculties,
  useSaveFaculty,
  useSaveStudyProgram,
  type Faculty,
  type StudyProgram,
} from '@/features/academic/api'
import { LEVEL_OPTIONS, studyProgramLabel } from '@/features/academic/labels'
import { facultySchema, studyProgramSchema } from '@/features/academic/schema'
import { EmptyState } from '@/shared/components/empty-state'
import { ErrorState } from '@/shared/components/error-state'
import { FormDialog, FormDialogForm } from '@/shared/components/form-dialog'
import { PageHeader } from '@/shared/components/page-header'
import { RowActions } from '@/shared/components/row-actions'
import { SectionCard } from '@/shared/components/section-card'
import { SelectField } from '@/shared/components/select-field'
import { TextField } from '@/shared/components/text-field'
import { applyServerErrors, useZodForm } from '@/shared/lib/form'
import { formatNumber } from '@/shared/lib/format'
import { notify } from '@/shared/lib/notify'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import { Skeleton } from '@/shared/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/ui/table'

type FacultyDialog = { open: boolean; faculty?: Faculty }
type ProgramDialog = { open: boolean; facultyId?: string; program?: StudyProgram }

export function FacultiesPage() {
  const { hasPermission } = useAuth()
  const canWrite = hasPermission('faculty:write')
  const canReadStudents = hasPermission('student:read')
  const faculties = useFaculties()
  const [facultyDialog, setFacultyDialog] = useState<FacultyDialog>({ open: false })
  const [programDialog, setProgramDialog] = useState<ProgramDialog>({ open: false })

  return (
    <div className="space-y-5 md:space-y-6">
      <PageHeader
        title="Fakultas & Program Studi"
        description="Unit akademik tempat mahasiswa dan dosen bernaung."
        actions={
          canWrite && (
            <Button onClick={() => setFacultyDialog({ open: true })}>
              <Plus />
              Tambah fakultas
            </Button>
          )
        }
      />

      {faculties.isPending ? (
        <div className="space-y-4">
          <Skeleton className="h-48 w-full rounded-xl" />
          <Skeleton className="h-48 w-full rounded-xl" />
        </div>
      ) : faculties.error ? (
        <ErrorState error={faculties.error} onRetry={() => void faculties.refetch()} />
      ) : faculties.data.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="Belum ada fakultas"
          description={
            canWrite
              ? 'Tambahkan fakultas, lalu program studi di dalamnya.'
              : 'Data fakultas belum diisi administrator.'
          }
        />
      ) : (
        <div className="space-y-4 @5xl/main:space-y-6">
          {faculties.data.map((faculty) => (
            <SectionCard
              key={faculty.id}
              title={
                <span className="flex flex-wrap items-center gap-2">
                  {faculty.name}
                  <Badge variant="outline" className="font-mono">
                    {faculty.code}
                  </Badge>
                </span>
              }
              description={`${faculty.studyPrograms.length} program studi`}
              action={
                canWrite && (
                  <div className="flex items-center gap-1">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setProgramDialog({ open: true, facultyId: faculty.id })}
                    >
                      <Plus />
                      Prodi
                    </Button>
                    <FacultyActions
                      faculty={faculty}
                      onEdit={() => setFacultyDialog({ open: true, faculty })}
                    />
                  </div>
                )
              }
              contentClassName="px-0"
            >
              {faculty.studyPrograms.length === 0 ? (
                <p className="px-6 text-sm text-muted-foreground">
                  Belum ada program studi di fakultas ini.
                </p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="pl-6">Program studi</TableHead>
                      <TableHead className="w-28">Kode</TableHead>
                      <TableHead className="w-28 text-right">Mahasiswa</TableHead>
                      <TableHead className="w-24 text-right">Dosen</TableHead>
                      {canWrite && <TableHead className="w-14 pr-6" aria-label="Aksi" />}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {faculty.studyPrograms.map((p) => (
                      <TableRow key={p.id}>
                        <TableCell className="pl-6 font-medium">{studyProgramLabel(p)}</TableCell>
                        <TableCell className="font-mono text-xs">{p.code}</TableCell>
                        <TableCell className="text-right tabular-nums">
                          {canReadStudents && p.studentCount > 0 ? (
                            <Link
                              to={`/mahasiswa?studyProgramId=${p.id}`}
                              className="text-brand underline-offset-4 hover:underline"
                            >
                              {formatNumber(p.studentCount)}
                            </Link>
                          ) : (
                            formatNumber(p.studentCount)
                          )}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {formatNumber(p.lecturerCount)}
                        </TableCell>
                        {canWrite && (
                          <TableCell className="pr-6 text-right">
                            <ProgramActions
                              program={p}
                              onEdit={() =>
                                setProgramDialog({ open: true, facultyId: faculty.id, program: p })
                              }
                            />
                          </TableCell>
                        )}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </SectionCard>
          ))}
        </div>
      )}

      {canWrite && (
        <>
          <FormDialog
            open={facultyDialog.open}
            onOpenChange={(open) => setFacultyDialog((d) => ({ ...d, open }))}
            size="sm"
            title={facultyDialog.faculty ? 'Ubah fakultas' : 'Tambah fakultas'}
          >
            <FacultyForm
              faculty={facultyDialog.faculty}
              onDone={() => setFacultyDialog((d) => ({ ...d, open: false }))}
            />
          </FormDialog>
          <FormDialog
            open={programDialog.open}
            onOpenChange={(open) => setProgramDialog((d) => ({ ...d, open }))}
            size="sm"
            title={programDialog.program ? 'Ubah program studi' : 'Tambah program studi'}
          >
            <StudyProgramForm
              faculties={faculties.data ?? []}
              facultyId={programDialog.facultyId}
              program={programDialog.program}
              onDone={() => setProgramDialog((d) => ({ ...d, open: false }))}
            />
          </FormDialog>
        </>
      )}
    </div>
  )
}

function FacultyActions({ faculty, onEdit }: { faculty: Faculty; onEdit: () => void }) {
  const remove = useDeleteFaculty()
  return (
    <RowActions
      label={faculty.name}
      actions={[
        { label: 'Ubah', icon: Pencil, onSelect: onEdit },
        {
          label: faculty.studyPrograms.length > 0 ? 'Hapus (masih ada prodi)' : 'Hapus',
          icon: Trash2,
          destructive: true,
          disabled: faculty.studyPrograms.length > 0,
          confirm: {
            title: `Hapus ${faculty.name}?`,
            description: 'Fakultas yang dihapus tidak dapat dikembalikan.',
            confirmText: 'Hapus',
            destructive: true,
          },
          onSelect: async () => {
            try {
              await remove.mutateAsync(faculty.id)
              notify.success(`${faculty.name} dihapus`)
            } catch (err) {
              notify.error(err)
            }
          },
        },
      ]}
    />
  )
}

function ProgramActions({ program, onEdit }: { program: StudyProgram; onEdit: () => void }) {
  const remove = useDeleteStudyProgram()
  const inUse = program.studentCount > 0 || program.lecturerCount > 0
  return (
    <RowActions
      label={program.name}
      actions={[
        { label: 'Ubah', icon: Pencil, onSelect: onEdit },
        {
          label: inUse ? 'Hapus (masih dipakai)' : 'Hapus',
          icon: Trash2,
          destructive: true,
          disabled: inUse,
          confirm: {
            title: `Hapus program studi ${program.name}?`,
            description: 'Program studi yang dihapus tidak dapat dikembalikan.',
            confirmText: 'Hapus',
            destructive: true,
          },
          onSelect: async () => {
            try {
              await remove.mutateAsync(program.id)
              notify.success(`Program studi ${program.name} dihapus`)
            } catch (err) {
              notify.error(err)
            }
          },
        },
      ]}
    />
  )
}

function FacultyForm({ faculty, onDone }: { faculty?: Faculty; onDone: () => void }) {
  const save = useSaveFaculty()
  const form = useZodForm(facultySchema, {
    defaultValues: { code: faculty?.code ?? '', name: faculty?.name ?? '' },
  })

  const onSubmit = form.handleSubmit(async (v) => {
    try {
      await save.mutateAsync({ id: faculty?.id, version: faculty?.version, ...v })
      notify.success(faculty ? 'Fakultas disimpan' : `${v.name} ditambahkan`)
      onDone()
    } catch (err) {
      if (!applyServerErrors(form, err)) notify.error(err)
    }
  })

  return (
    <FormDialogForm
      onSubmit={onSubmit}
      submitLabel={faculty ? 'Simpan' : 'Tambah'}
      pending={save.isPending}
    >
      <TextField
        control={form.control}
        name="code"
        label="Kode"
        description="Contoh: FT, FEB."
        autoComplete="off"
        autoFocus
        className="font-mono uppercase"
        transform={(v) => v.toUpperCase().replace(/\s+/g, '')}
      />
      <TextField
        control={form.control}
        name="name"
        label="Nama fakultas"
        placeholder="Fakultas Teknik"
        autoComplete="off"
      />
    </FormDialogForm>
  )
}

function StudyProgramForm({
  faculties,
  facultyId,
  program,
  onDone,
}: {
  faculties: Faculty[]
  facultyId?: string
  program?: StudyProgram
  onDone: () => void
}) {
  const save = useSaveStudyProgram()
  const form = useZodForm(studyProgramSchema, {
    defaultValues: {
      facultyId: program?.facultyId ?? facultyId ?? '',
      code: program?.code ?? '',
      name: program?.name ?? '',
      level: program?.level ?? 'S1',
    },
  })

  const onSubmit = form.handleSubmit(async (v) => {
    try {
      await save.mutateAsync({ id: program?.id, version: program?.version, ...v })
      notify.success(program ? 'Program studi disimpan' : `${studyProgramLabel(v)} ditambahkan`)
      onDone()
    } catch (err) {
      if (!applyServerErrors(form, err)) notify.error(err)
    }
  })

  return (
    <FormDialogForm
      onSubmit={onSubmit}
      submitLabel={program ? 'Simpan' : 'Tambah'}
      pending={save.isPending}
    >
      <SelectField
        control={form.control}
        name="facultyId"
        label="Fakultas"
        placeholder="Pilih fakultas"
        options={faculties.map((f) => ({ value: f.id, label: f.name }))}
      />
      <div className="grid gap-4 sm:grid-cols-[8rem_1fr]">
        <SelectField control={form.control} name="level" label="Jenjang" options={LEVEL_OPTIONS} />
        <TextField
          control={form.control}
          name="code"
          label="Kode"
          description="Unik di seluruh kampus."
          autoComplete="off"
          className="font-mono uppercase"
          transform={(v) => v.toUpperCase().replace(/\s+/g, '')}
        />
      </div>
      <TextField
        control={form.control}
        name="name"
        label="Nama program studi"
        placeholder="Informatika"
        autoComplete="off"
        autoFocus={!program}
      />
    </FormDialogForm>
  )
}
