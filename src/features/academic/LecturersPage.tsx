import { KeyRound, Pencil, Plus, Search, UserRoundSearch } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { useAuth } from '@/app/auth/useAuth'
import {
  useCreateLecturerAccount,
  useLecturers,
  useSaveLecturer,
  useStudyPrograms,
  type Lecturer,
  type LecturerListQuery,
} from '@/features/academic/api'
import { notifyActivationEmail } from '@/features/academic/activation'
import { LecturerStatusBadge, TemporaryPasswordDialog } from '@/features/academic/components'
import {
  LECTURER_STATUS_OPTIONS,
  studyProgramLabel,
  studyProgramOptions,
} from '@/features/academic/labels'
import { lecturerSchema, orNull } from '@/features/academic/schema'
import { DataTable } from '@/shared/components/data-table/data-table'
import type { DataTableColumn } from '@/shared/components/data-table/types'
import { EmptyState } from '@/shared/components/empty-state'
import { FilterBar } from '@/shared/components/filter-bar'
import { FormDialog, FormDialogForm } from '@/shared/components/form-dialog'
import { PageHeader } from '@/shared/components/page-header'
import { RowActions } from '@/shared/components/row-actions'
import { SelectField } from '@/shared/components/select-field'
import { TextField } from '@/shared/components/text-field'
import { useListFilterForm } from '@/shared/hooks/use-list-filter-form'
import { useListParams } from '@/shared/hooks/use-list-params'
import { applyServerErrors, useZodForm } from '@/shared/lib/form'
import { formatNumber } from '@/shared/lib/format'
import { USERNAME_HINT, USERNAME_PATTERN } from '@/features/users/schema'
import { z } from 'zod'
import { notify } from '@/shared/lib/notify'
import { Button } from '@/shared/ui/button'

type Dialog = { open: boolean; lecturer?: Lecturer }
type Credential = { username: string; password: string }

export function LecturersPage() {
  const { hasPermission } = useAuth()
  const canWrite = hasPermission('lecturer:write')
  const canReadStudents = hasPermission('student:read')
  const [dialog, setDialog] = useState<Dialog>({ open: false })
  const [accountFor, setAccountFor] = useState<Lecturer>()
  const [credential, setCredential] = useState<Credential>()
  const list = useListParams({
    defaultSort: 'fullName,asc',
    filters: ['studyProgramId', 'status'] as const,
  })
  const lecturers = useLecturers(list.query as LecturerListQuery)
  const programs = useStudyPrograms()
  const filters = useListFilterForm(
    list,
    { q: '', studyProgramId: '', status: '' },
    { onUnchanged: () => void lecturers.refetch() },
  )

  const columns: DataTableColumn<Lecturer>[] = [
    {
      id: 'fullName',
      header: 'Dosen',
      sortable: true,
      className: 'min-w-56',
      cell: (l) => (
        <div className="grid min-w-0 gap-0.5">
          <span className="truncate font-medium">{l.fullName}</span>
          {l.email && <span className="truncate text-xs text-muted-foreground">{l.email}</span>}
          {l.userId && <span className="text-xs text-muted-foreground">Punya akun login</span>}
        </div>
      ),
    },
    {
      id: 'nidn',
      header: 'NIDN',
      sortable: true,
      className: 'w-36',
      cell: (l) =>
        l.nidn ? (
          <span className="font-mono text-xs">{l.nidn}</span>
        ) : (
          <span className="text-muted-foreground">—</span>
        ),
    },
    {
      id: 'studyProgram',
      header: 'Homebase',
      className: 'min-w-44',
      cell: (l) =>
        l.studyProgram ? (
          studyProgramLabel(l.studyProgram)
        ) : (
          <span className="text-muted-foreground">—</span>
        ),
    },
    {
      id: 'adviseeCount',
      header: 'Mhs. wali',
      align: 'right',
      className: 'w-24 tabular-nums',
      cell: (l) =>
        canReadStudents && l.adviseeCount > 0 ? (
          <Link
            to={`/mahasiswa?advisorId=${l.id}`}
            className="text-brand underline-offset-4 hover:underline"
          >
            {formatNumber(l.adviseeCount)}
          </Link>
        ) : (
          formatNumber(l.adviseeCount)
        ),
    },
    {
      id: 'status',
      header: 'Status',
      sortable: true,
      className: 'w-28',
      cell: (l) => <LecturerStatusBadge status={l.status} />,
    },
    ...(canWrite
      ? [
          {
            id: 'actions',
            header: <span className="sr-only">Aksi</span>,
            align: 'right' as const,
            className: 'w-14',
            cell: (l: Lecturer) => (
              <RowActions
                label={l.fullName}
                actions={[
                  {
                    label: 'Ubah',
                    icon: Pencil,
                    onSelect: () => setDialog({ open: true, lecturer: l }),
                  },
                  {
                    label: 'Buat akun login',
                    icon: KeyRound,
                    hidden: !!l.userId,
                    onSelect: () => setAccountFor(l),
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
        title="Dosen"
        description="Data dosen untuk homebase program studi dan dosen wali mahasiswa."
        actions={
          canWrite && (
            <Button onClick={() => setDialog({ open: true })}>
              <Plus />
              Tambah dosen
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
          placeholder="Nama, NIDN, atau email"
        />
        <SelectField
          control={filters.control}
          name="studyProgramId"
          label="Homebase"
          allLabel="Semua program studi"
          options={studyProgramOptions(programs.data)}
        />
        <SelectField
          control={filters.control}
          name="status"
          label="Status"
          allLabel="Semua status"
          options={LECTURER_STATUS_OPTIONS}
        />
      </FilterBar>

      <DataTable
        caption="Daftar dosen"
        columns={columns}
        getRowId={(l) => l.id}
        rows={lecturers.data?.items}
        totalItems={lecturers.data?.totalItems}
        page={list.page}
        size={list.size}
        sort={list.sort}
        onPageChange={list.setPage}
        onSizeChange={list.setSize}
        onSortChange={list.setSort}
        isLoading={lecturers.isPending}
        isFetching={lecturers.isFetching}
        error={lecturers.error}
        onRetry={() => void lecturers.refetch()}
        empty={
          <EmptyState
            icon={UserRoundSearch}
            title={filters.isActive ? 'Tidak ada dosen yang cocok' : 'Belum ada dosen'}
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
          title={dialog.lecturer ? `Ubah ${dialog.lecturer.fullName}` : 'Tambah dosen'}
          description={
            dialog.lecturer
              ? undefined
              : 'Akun login dosen belum dibuat otomatis pada tahap ini; data dipakai untuk dosen wali.'
          }
        >
          <LecturerForm
            lecturer={dialog.lecturer}
            onDone={() => setDialog((d) => ({ ...d, open: false }))}
          />
        </FormDialog>
      )}

      {canWrite && (
        <FormDialog
          open={!!accountFor}
          onOpenChange={(open) => !open && setAccountFor(undefined)}
          size="sm"
          title={`Buat akun login ${accountFor?.fullName ?? ''}`}
          description={
            accountFor?.email
              ? `Tautan aktivasi dikirim ke ${accountFor.email}.`
              : 'Dosen belum memiliki email, jadi dibuatkan kata sandi sementara.'
          }
        >
          {accountFor && (
            <AccountForm
              lecturer={accountFor}
              onDone={(cred) => {
                setAccountFor(undefined)
                setCredential(cred)
              }}
            />
          )}
        </FormDialog>
      )}

      {credential && (
        <TemporaryPasswordDialog
          open
          onOpenChange={(open) => !open && setCredential(undefined)}
          username={credential.username}
          password={credential.password}
        />
      )}
    </div>
  )
}

const accountSchema = z.object({
  username: z.string().trim().regex(USERNAME_PATTERN, USERNAME_HINT),
})

function AccountForm({
  lecturer,
  onDone,
}: {
  lecturer: Lecturer
  onDone: (credential?: Credential) => void
}) {
  const create = useCreateLecturerAccount()
  const form = useZodForm(accountSchema, { defaultValues: { username: lecturer.nidn ?? '' } })

  const onSubmit = form.handleSubmit(async (v) => {
    try {
      const res = await create.mutateAsync({ id: lecturer.id, username: v.username })
      const { activation } = res
      if (activation.method === 'EMAIL') {
        notifyActivationEmail(activation, 'Akun login dosen dibuat')
        onDone()
      } else if (activation.temporaryPassword) {
        onDone({ username: v.username, password: activation.temporaryPassword })
      }
    } catch (err) {
      if (!applyServerErrors(form, err)) notify.error(err)
    }
  })

  return (
    <FormDialogForm onSubmit={onSubmit} submitLabel="Buat akun" pending={create.isPending}>
      <TextField
        control={form.control}
        name="username"
        label="Username"
        description="Boleh NIDN. Peran Dosen diberikan otomatis."
        autoComplete="off"
        autoFocus
      />
    </FormDialogForm>
  )
}

function LecturerForm({ lecturer, onDone }: { lecturer?: Lecturer; onDone: () => void }) {
  const save = useSaveLecturer()
  const programs = useStudyPrograms()
  const form = useZodForm(lecturerSchema, {
    defaultValues: {
      nidn: lecturer?.nidn ?? '',
      fullName: lecturer?.fullName ?? '',
      email: lecturer?.email ?? '',
      studyProgramId: lecturer?.studyProgram?.id ?? '',
      status: lecturer?.status ?? 'ACTIVE',
    },
  })

  const onSubmit = form.handleSubmit(async (v) => {
    try {
      await save.mutateAsync({
        id: lecturer?.id,
        version: lecturer?.version,
        nidn: orNull(v.nidn),
        fullName: v.fullName,
        email: orNull(v.email),
        studyProgramId: orNull(v.studyProgramId),
        status: v.status,
      })
      notify.success(lecturer ? 'Data dosen disimpan' : `${v.fullName} ditambahkan`)
      onDone()
    } catch (err) {
      if (!applyServerErrors(form, err)) notify.error(err)
    }
  })

  return (
    <FormDialogForm
      onSubmit={onSubmit}
      submitLabel={lecturer ? 'Simpan' : 'Tambah dosen'}
      pending={save.isPending}
    >
      <TextField
        control={form.control}
        name="fullName"
        label="Nama lengkap (dengan gelar)"
        autoComplete="off"
        autoFocus
      />
      <TextField
        control={form.control}
        name="nidn"
        label="NIDN (opsional)"
        inputMode="numeric"
        autoComplete="off"
        className="font-mono"
      />
      <TextField
        control={form.control}
        name="email"
        label="Email (opsional)"
        type="email"
        autoComplete="off"
      />
      <SelectField
        control={form.control}
        name="studyProgramId"
        label="Homebase (opsional)"
        allLabel="Belum ditentukan"
        options={studyProgramOptions(programs.data)}
      />
      {lecturer && (
        <SelectField
          control={form.control}
          name="status"
          label="Status"
          description="Dosen nonaktif tidak muncul di pilihan dosen wali."
          options={LECTURER_STATUS_OPTIONS}
        />
      )}
    </FormDialogForm>
  )
}
