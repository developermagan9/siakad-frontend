import { GraduationCap, Plus, Search } from 'lucide-react'
import { Link } from 'react-router'
import { useAuth } from '@/app/auth/useAuth'
import {
  useLecturers,
  useStudents,
  useStudyPrograms,
  type StudentListQuery,
  type StudentSummary,
} from '@/features/academic/api'
import { StudentStatusBadge } from '@/features/academic/components'
import { CreateStudentDialog } from '@/features/academic/CreateStudentDialog'
import {
  entryYearOptions,
  STUDENT_STATUS_OPTIONS,
  studyProgramLabel,
  studyProgramOptions,
} from '@/features/academic/labels'
import { DataTable } from '@/shared/components/data-table/data-table'
import type { DataTableColumn } from '@/shared/components/data-table/types'
import { EmptyState } from '@/shared/components/empty-state'
import { FilterBar } from '@/shared/components/filter-bar'
import { PageHeader } from '@/shared/components/page-header'
import { SelectField } from '@/shared/components/select-field'
import { TextField } from '@/shared/components/text-field'
import { useBoolean } from '@/shared/hooks/use-boolean'
import { useListFilterForm } from '@/shared/hooks/use-list-filter-form'
import { useListParams } from '@/shared/hooks/use-list-params'
import { Button } from '@/shared/ui/button'

const columns: DataTableColumn<StudentSummary>[] = [
  {
    id: 'nim',
    header: 'NIM',
    sortable: true,
    className: 'w-36',
    cell: (s) => <span className="font-mono text-xs">{s.nim}</span>,
  },
  {
    id: 'fullName',
    header: 'Nama',
    sortable: true,
    className: 'min-w-52',
    cell: (s) => (
      <Link to={`/mahasiswa/${s.id}`} className="font-medium hover:underline">
        {s.fullName}
      </Link>
    ),
  },
  {
    id: 'studyProgram',
    header: 'Program studi',
    className: 'min-w-44',
    cell: (s) => studyProgramLabel(s.studyProgram),
  },
  {
    id: 'entryYear',
    header: 'Angkatan',
    sortable: true,
    className: 'w-28 tabular-nums',
    cell: (s) => s.entryYear,
  },
  {
    id: 'advisor',
    header: 'Dosen wali',
    className: 'min-w-44',
    cell: (s) => s.advisorName ?? <span className="text-muted-foreground">—</span>,
  },
  {
    id: 'status',
    header: 'Status',
    sortable: true,
    className: 'w-28',
    cell: (s) => <StudentStatusBadge status={s.status} />,
  },
]

export function StudentsPage() {
  const { hasPermission } = useAuth()
  const canWrite = hasPermission('student:write')
  const createDialog = useBoolean()
  const list = useListParams({
    defaultSort: 'nim,asc',
    filters: ['studyProgramId', 'entryYear', 'status', 'advisorId'] as const,
  })
  const students = useStudents(list.query as StudentListQuery)
  const programs = useStudyPrograms()
  // Semua dosen (termasuk nonaktif) agar filter dari tautan "Mhs. wali" tetap terbaca.
  const lecturers = useLecturers({ size: 100, sort: 'fullName,asc' })
  const filters = useListFilterForm(
    list,
    { q: '', studyProgramId: '', entryYear: '', status: '', advisorId: '' },
    { onUnchanged: () => void students.refetch() },
  )

  return (
    <div className="space-y-5 md:space-y-6">
      <PageHeader
        title="Mahasiswa"
        description="Data induk mahasiswa beserta akun login SIAKAD-nya."
        actions={
          canWrite && (
            <Button onClick={createDialog.setTrue}>
              <Plus />
              Tambah mahasiswa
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
          placeholder="NIM atau nama"
        />
        <SelectField
          control={filters.control}
          name="studyProgramId"
          label="Program studi"
          allLabel="Semua program studi"
          options={studyProgramOptions(programs.data)}
        />
        <SelectField
          control={filters.control}
          name="entryYear"
          label="Angkatan"
          allLabel="Semua angkatan"
          options={entryYearOptions()}
        />
        <SelectField
          control={filters.control}
          name="advisorId"
          label="Dosen wali"
          allLabel="Semua dosen wali"
          options={(lecturers.data?.items ?? []).map((l) => ({ value: l.id, label: l.fullName }))}
        />
        <SelectField
          control={filters.control}
          name="status"
          label="Status"
          allLabel="Semua status"
          options={STUDENT_STATUS_OPTIONS}
        />
      </FilterBar>

      <DataTable
        caption="Daftar mahasiswa"
        columns={columns}
        getRowId={(s) => s.id}
        rows={students.data?.items}
        totalItems={students.data?.totalItems}
        page={list.page}
        size={list.size}
        sort={list.sort}
        onPageChange={list.setPage}
        onSizeChange={list.setSize}
        onSortChange={list.setSort}
        isLoading={students.isPending}
        isFetching={students.isFetching}
        error={students.error}
        onRetry={() => void students.refetch()}
        empty={
          <EmptyState
            icon={GraduationCap}
            title={filters.isActive ? 'Tidak ada mahasiswa yang cocok' : 'Belum ada mahasiswa'}
            description={
              filters.isActive ? 'Ubah kata kunci atau filter, lalu tekan Cari.' : undefined
            }
          />
        }
      />

      {canWrite && (
        <CreateStudentDialog open={createDialog.value} onOpenChange={createDialog.setValue} />
      )}
    </div>
  )
}
