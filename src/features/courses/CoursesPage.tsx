import { BookOpen, Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useWatch } from 'react-hook-form'
import { useAuth } from '@/app/auth/useAuth'
import { useStudyPrograms } from '@/features/academic/api'
import { studyProgramLabel, studyProgramOptions } from '@/features/academic/labels'
import {
  useCourses,
  useDeleteCourse,
  useSaveCourse,
  type Course,
  type CourseListQuery,
} from '@/features/courses/api'
import {
  COURSE_STATUS_OPTIONS,
  COURSE_TYPE_LABEL,
  COURSE_TYPE_OPTIONS,
  SEMESTER_OPTIONS,
} from '@/features/courses/labels'
import { courseBody, courseFormValues, courseSchema } from '@/features/courses/schema'
import { CheckboxGroupField } from '@/shared/components/checkbox-group-field'
import { DataTable } from '@/shared/components/data-table/data-table'
import type { DataTableColumn } from '@/shared/components/data-table/types'
import { EmptyState } from '@/shared/components/empty-state'
import { FilterBar } from '@/shared/components/filter-bar'
import { FormDialog, FormDialogForm } from '@/shared/components/form-dialog'
import { PageHeader } from '@/shared/components/page-header'
import { RowActions } from '@/shared/components/row-actions'
import { SelectField } from '@/shared/components/select-field'
import { TextareaField } from '@/shared/components/textarea-field'
import { TextField } from '@/shared/components/text-field'
import { useListFilterForm } from '@/shared/hooks/use-list-filter-form'
import { useListParams } from '@/shared/hooks/use-list-params'
import { applyServerErrors, useZodForm } from '@/shared/lib/form'
import { notify } from '@/shared/lib/notify'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'

type Dialog = { open: boolean; course?: Course }

export function CoursesPage() {
  const { hasPermission } = useAuth()
  const canWrite = hasPermission('course:write')
  const [dialog, setDialog] = useState<Dialog>({ open: false })
  const remove = useDeleteCourse()
  const programs = useStudyPrograms()

  const list = useListParams({
    defaultSort: 'code,asc',
    filters: ['studyProgramId', 'semester', 'type', 'status'] as const,
  })
  const courses = useCourses(list.query as CourseListQuery)
  const filters = useListFilterForm(
    list,
    { q: '', studyProgramId: '', semester: '', type: '', status: '' },
    { onUnchanged: () => void courses.refetch() },
  )

  const columns: DataTableColumn<Course>[] = [
    {
      id: 'code',
      header: 'Kode',
      sortable: true,
      className: 'w-28',
      cell: (c) => <span className="font-mono text-xs">{c.code}</span>,
    },
    {
      id: 'name',
      header: 'Mata kuliah',
      sortable: true,
      className: 'min-w-56',
      cell: (c) => (
        <div className="grid min-w-0 gap-0.5">
          <span className="truncate font-medium">{c.name}</span>
          {c.prerequisites.length > 0 && (
            <span className="truncate text-xs text-muted-foreground">
              Prasyarat: {c.prerequisites.map((p) => p.code).join(', ')}
            </span>
          )}
        </div>
      ),
    },
    {
      id: 'studyProgram',
      header: 'Program studi',
      className: 'min-w-40',
      cell: (c) => studyProgramLabel(c.studyProgram),
    },
    {
      id: 'semester',
      header: 'Semester',
      sortable: true,
      align: 'right',
      className: 'w-24 tabular-nums',
      cell: (c) => c.semester,
    },
    {
      id: 'credits',
      header: 'SKS',
      sortable: true,
      align: 'right',
      className: 'w-20 tabular-nums',
      cell: (c) => c.credits,
    },
    {
      id: 'type',
      header: 'Jenis',
      className: 'w-24',
      cell: (c) => COURSE_TYPE_LABEL[c.type],
    },
    {
      id: 'status',
      header: 'Status',
      className: 'w-28',
      cell: (c) =>
        c.status === 'ACTIVE' ? (
          <Badge variant="outline" className="border-status-good/40 text-status-good">
            <span className="size-1.5 rounded-full bg-status-good" aria-hidden />
            Aktif
          </Badge>
        ) : (
          <Badge variant="secondary">
            <span className="size-1.5 rounded-full bg-status-neutral" aria-hidden />
            Nonaktif
          </Badge>
        ),
    },
    ...(canWrite
      ? [
          {
            id: 'actions',
            header: <span className="sr-only">Aksi</span>,
            align: 'right' as const,
            className: 'w-14',
            cell: (c: Course) => (
              <RowActions
                label={c.name}
                actions={[
                  {
                    label: 'Ubah',
                    icon: Pencil,
                    onSelect: () => setDialog({ open: true, course: c }),
                  },
                  {
                    label: 'Hapus',
                    icon: Trash2,
                    destructive: true,
                    confirm: {
                      title: `Hapus ${c.name}?`,
                      description:
                        'Mata kuliah yang dihapus tidak dapat dikembalikan. Bila tidak ditawarkan lagi, ubah statusnya menjadi Nonaktif.',
                      confirmText: 'Hapus',
                      destructive: true,
                    },
                    onSelect: async () => {
                      try {
                        await remove.mutateAsync(c.id)
                        notify.success(`${c.name} dihapus`)
                      } catch (err) {
                        notify.error(err)
                      }
                    },
                  },
                ]}
              />
            ),
          },
        ]
      : []),
  ]

  return (
    <div className="space-y-5 md:space-y-6">
      <PageHeader
        title="Mata Kuliah"
        description="Katalog mata kuliah per program studi beserta SKS, semester anjuran, dan prasyaratnya."
        actions={
          canWrite && (
            <Button onClick={() => setDialog({ open: true })}>
              <Plus />
              Tambah mata kuliah
            </Button>
          )
        }
      />

      <FilterBar onSubmit={filters.apply} onReset={filters.reset} canReset={filters.canReset}>
        <TextField
          control={filters.control}
          name="q"
          label="Kata kunci"
          type="search"
          icon={Search}
          placeholder="Kode atau nama"
        />
        <SelectField
          control={filters.control}
          name="studyProgramId"
          label="Program studi"
          allLabel="Semua prodi"
          options={studyProgramOptions(programs.data)}
        />
        <SelectField
          control={filters.control}
          name="semester"
          label="Semester"
          allLabel="Semua semester"
          options={SEMESTER_OPTIONS}
        />
        <SelectField
          control={filters.control}
          name="type"
          label="Jenis"
          allLabel="Semua jenis"
          options={COURSE_TYPE_OPTIONS}
        />
        <SelectField
          control={filters.control}
          name="status"
          label="Status"
          allLabel="Semua status"
          options={COURSE_STATUS_OPTIONS}
        />
      </FilterBar>

      <DataTable
        caption="Daftar mata kuliah"
        columns={columns}
        getRowId={(c) => c.id}
        rows={courses.data?.items}
        totalItems={courses.data?.totalItems}
        page={list.page}
        size={list.size}
        sort={list.sort}
        onPageChange={list.setPage}
        onSizeChange={list.setSize}
        onSortChange={list.setSort}
        isLoading={courses.isPending}
        isFetching={courses.isFetching}
        error={courses.error}
        onRetry={() => void courses.refetch()}
        empty={
          <EmptyState
            icon={BookOpen}
            title={filters.isActive ? 'Tidak ada mata kuliah yang cocok' : 'Belum ada mata kuliah'}
            description={
              filters.isActive ? 'Ubah kata kunci atau filter, lalu tekan Cari.' : undefined
            }
          />
        }
      />

      {canWrite && (
        <FormDialog
          open={dialog.open}
          onOpenChange={(open) => setDialog((d) => ({ ...d, open }))}
          title={dialog.course ? `Ubah ${dialog.course.name}` : 'Tambah mata kuliah'}
        >
          <CourseForm
            course={dialog.course}
            defaultProgramId={list.filters.studyProgramId ?? ''}
            onDone={() => setDialog((d) => ({ ...d, open: false }))}
          />
        </FormDialog>
      )}
    </div>
  )
}

function CourseForm({
  course,
  defaultProgramId,
  onDone,
}: {
  course?: Course
  defaultProgramId: string
  onDone: () => void
}) {
  const save = useSaveCourse()
  const programs = useStudyPrograms()
  const form = useZodForm(courseSchema, {
    defaultValues: courseFormValues(course, defaultProgramId),
  })
  const studyProgramId = useWatch({ control: form.control, name: 'studyProgramId' })
  const candidates = useCourses(
    { studyProgramId, size: 100, sort: 'semester,asc' },
    Boolean(studyProgramId),
  )
  const prerequisiteOptions = (candidates.data?.items ?? [])
    .filter((c) => c.id !== course?.id)
    .map((c) => ({
      value: c.id,
      label: `${c.code} · ${c.name}`,
      description: `Semester ${c.semester} · ${c.credits} SKS`,
    }))

  const onSubmit = form.handleSubmit(async (v) => {
    try {
      await save.mutateAsync({
        ...courseBody(v),
        id: course?.id,
        status: v.status,
        version: course?.version,
      })
      notify.success(course ? 'Mata kuliah disimpan' : `${v.name} ditambahkan`)
      onDone()
    } catch (err) {
      if (!applyServerErrors(form, err)) notify.error(err)
    }
  })

  return (
    <FormDialogForm
      onSubmit={onSubmit}
      submitLabel={course ? 'Simpan' : 'Tambah mata kuliah'}
      pending={save.isPending}
    >
      <SelectField
        control={form.control}
        name="studyProgramId"
        label="Program studi"
        placeholder="Pilih program studi"
        options={studyProgramOptions(programs.data)}
      />
      <div className="grid gap-4 sm:grid-cols-[10rem_1fr]">
        <TextField
          control={form.control}
          name="code"
          label="Kode"
          autoComplete="off"
          autoFocus
          className="font-mono uppercase"
          transform={(v) => v.toUpperCase().replace(/\s+/g, '')}
        />
        <TextField
          control={form.control}
          name="name"
          label="Nama mata kuliah"
          placeholder="Struktur Data"
          autoComplete="off"
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <TextField
          control={form.control}
          name="credits"
          label="SKS"
          type="number"
          inputMode="numeric"
        />
        <SelectField
          control={form.control}
          name="semester"
          label="Semester anjuran"
          options={SEMESTER_OPTIONS}
        />
        <SelectField
          control={form.control}
          name="type"
          label="Jenis"
          options={COURSE_TYPE_OPTIONS}
        />
      </div>
      {course && (
        <SelectField
          control={form.control}
          name="status"
          label="Status"
          description="Nonaktifkan mata kuliah yang tidak ditawarkan lagi."
          options={COURSE_STATUS_OPTIONS}
        />
      )}
      <CheckboxGroupField
        control={form.control}
        name="prerequisiteIds"
        label="Prasyarat (opsional)"
        description="Mata kuliah yang harus sudah diambil sebelumnya."
        options={prerequisiteOptions}
        loading={Boolean(studyProgramId) && candidates.isPending}
        emptyText={
          studyProgramId ? 'Belum ada mata kuliah lain di prodi ini.' : 'Pilih program studi dulu.'
        }
      />
      <TextareaField
        control={form.control}
        name="description"
        label="Deskripsi (opsional)"
        rows={2}
        maxLength={1000}
      />
    </FormDialogForm>
  )
}
